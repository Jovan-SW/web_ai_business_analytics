import crypto from "crypto";
import path from "path";
import { revalidatePath } from "next/cache";
import { after, NextResponse } from "next/server";
import { DeleteObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { isObjectStorageConfigured, s3 } from "@/lib/neon/storage";
import { getAuthenticatedSessionUser, isValidUuid } from "@/lib/neon/rls";
import { prepareWorkspaceAiAnalysis } from "@/lib/neon/ai-jobs";
import {
  deleteUploadedDataSource,
  ensureWorkspaceForUpload,
  findDuplicateDataSource,
  getOnboardingState,
  recordUploadedDataSource,
} from "@/lib/neon/user-sync";
import { ALLOWED_MIME_TYPES, MAX_UPLOAD_BYTES } from "@/lib/onboarding/schema";
import type { IngestionJobDTO } from "@/lib/onboarding/ai-types";

const ASSETS_BUCKET = "assets";

export const maxDuration = 60;

type DetectedSourceType = "pdf" | "csv" | "xlsx";

function sanitizeFileName(rawName: string): string {
  const base = path.basename(rawName || "document");
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "");
  return (cleaned || "document").slice(0, 80);
}

function detectAndVerifyFileType(
  fileName: string,
  mimeType: string,
  buffer: Buffer
): { ok: true; sourceType: DetectedSourceType; canonicalMime: string } | { ok: false; reason: string } {
  const ext = path.extname(fileName).toLowerCase();

  if (ext === ".pdf") {
    const hasPdfMagic =
      buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    if (!hasPdfMagic) {
      return { ok: false, reason: "This file does not appear to be a valid PDF document." };
    }
    return { ok: true, sourceType: "pdf", canonicalMime: "application/pdf" };
  }

  if (ext === ".xlsx") {
    const hasZipMagic =
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04;
    if (!hasZipMagic) {
      return { ok: false, reason: "This file does not appear to be a valid Excel (.xlsx) workbook." };
    }
    return {
      ok: true,
      sourceType: "xlsx",
      canonicalMime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    };
  }

  if (ext === ".csv") {
    if (buffer.includes(0x00)) {
      return { ok: false, reason: "CSV files must contain plain text data." };
    }
    return { ok: true, sourceType: "csv", canonicalMime: "text/csv" };
  }

  if (mimeType && !ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())) {
    return {
      ok: false,
      reason: "Only PDF (.pdf), CSV (.csv), and Excel (.xlsx) files are supported.",
    };
  }

  return {
    ok: false,
    reason: "Unsupported file extension. Upload a .pdf, .csv, or .xlsx file.",
  };
}

export async function POST(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected a multipart/form-data upload." },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Select a PDF, CSV, or Excel file to upload." },
      { status: 400 }
    );
  }

  if (fileEntry.size === 0) {
    return NextResponse.json(
      { error: "The selected file is empty." },
      { status: 400 }
    );
  }

  if (fileEntry.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "File exceeds the 4 MB size limit." },
      { status: 413 }
    );
  }

  const rawPeriod = formData.get("periodLabel");
  const periodLabel =
    typeof rawPeriod === "string" && rawPeriod.trim()
      ? rawPeriod.trim().slice(0, 32)
      : null;

  const rawWorkspaceId = formData.get("workspaceId");
  const requestedWorkspaceId =
    typeof rawWorkspaceId === "string" && rawWorkspaceId.trim()
      ? rawWorkspaceId.trim()
      : null;

  const buffer = Buffer.from(await fileEntry.arrayBuffer());
  const safeFileName = sanitizeFileName(fileEntry.name);
  const typeCheck = detectAndVerifyFileType(safeFileName, fileEntry.type, buffer);

  if (!typeCheck.ok) {
    return NextResponse.json({ error: typeCheck.reason }, { status: 422 });
  }

  const fileSha256 = crypto.createHash("sha256").update(buffer).digest("hex");

  let workspaceId: string;
  try {
    workspaceId = await ensureWorkspaceForUpload(sessionUser, requestedWorkspaceId);
    const isDuplicate = await findDuplicateDataSource(
      sessionUser.id,
      workspaceId,
      fileSha256
    );
    if (isDuplicate) {
      return NextResponse.json(
        { error: "This exact document has already been uploaded to your workspace." },
        { status: 409 }
      );
    }
  } catch (error) {
    console.error("[api/onboarding/upload] workspace check failed", error);
    return NextResponse.json(
      { error: "Unable to prepare your workspace for upload." },
      { status: 500 }
    );
  }

  if (!isObjectStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Private document storage is not configured in this environment yet. Set Neon Object Storage credentials or use the guided form.",
      },
      { status: 503 }
    );
  }

  // Strict per-user & per-workspace storage prefix (anti path-traversal & tenant isolation)
  const storageKey = `users/${sessionUser.id}/${workspaceId}/${crypto.randomUUID()}-${safeFileName}`;

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: ASSETS_BUCKET,
        Key: storageKey,
        Body: buffer,
        ContentType: typeCheck.canonicalMime,
        Metadata: {
          "user-id": sessionUser.id,
          "workspace-id": workspaceId,
          "sha256": fileSha256,
        },
      })
    );
  } catch (error) {
    console.error("[api/onboarding/upload] S3 upload failed", error);
    return NextResponse.json(
      { error: "Could not store your document right now. Please try again." },
      { status: 502 }
    );
  }

  try {
    const { dataSource, workspaceStatus } = await recordUploadedDataSource({
      userId: sessionUser.id,
      workspaceId,
      sourceType: typeCheck.sourceType,
      fileName: safeFileName,
      mimeType: typeCheck.canonicalMime,
      fileSizeBytes: buffer.length,
      storageKey,
      fileSha256,
      periodLabel,
    });

    let latestJob: IngestionJobDTO | null = null;
    if (workspaceStatus === "active") {
      try {
        const prepared = await prepareWorkspaceAiAnalysis(
          sessionUser,
          workspaceId,
          "update"
        );
        latestJob = prepared.job;
        if (prepared.dispatch) {
          const dispatchFn = prepared.dispatch;
          after(async () => {
            try {
              await dispatchFn();
            } catch (dispatchErr) {
              console.error("[api/onboarding/upload] background AI dispatch warning", dispatchErr);
            }
          });
        }
      } catch (aiErr) {
        console.error("[api/onboarding/upload] AI queue warning", aiErr);
      }
    }

    const state = await getOnboardingState(sessionUser);
    revalidatePath("/dashboard");
    revalidatePath("/onboarding");

    return NextResponse.json(
      {
        dataSource,
        workspaceId,
        workspace: state.workspace,
        dataSources: state.dataSources,
        latestJob: latestJob ?? state.latestJob,
      },
      { status: 201 }
    );
  } catch (error) {
    // Clean up S3 object on DB failure to avoid orphaned private files
    try {
      await s3.send(
        new DeleteObjectCommand({
          Bucket: ASSETS_BUCKET,
          Key: storageKey,
        })
      );
    } catch (cleanupErr) {
      console.error("[api/onboarding/upload] S3 cleanup failed", cleanupErr);
    }

    const pgCode = (error as { code?: string } | null)?.code;
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "This exact document has already been uploaded to your workspace." },
        { status: 409 }
      );
    }

    console.error("[api/onboarding/upload] DB insert failed", error);
    return NextResponse.json(
      { error: "Unable to register uploaded file. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const sessionUser = await getAuthenticatedSessionUser();
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const sourceId = searchParams.get("id");
  if (!isValidUuid(sourceId)) {
    return NextResponse.json(
      { error: "Valid document id is required." },
      { status: 400 }
    );
  }

  try {
    const deleted = await deleteUploadedDataSource(sessionUser.id, sourceId);
    if (!deleted) {
      return NextResponse.json(
        { error: "Document not found." },
        { status: 404 }
      );
    }

    if (deleted.storageKey) {
      try {
        await s3.send(
          new DeleteObjectCommand({
            Bucket: ASSETS_BUCKET,
            Key: deleted.storageKey,
          })
        );
      } catch (storageErr) {
        console.error("[api/onboarding/upload] S3 delete warning", storageErr);
      }
    }

    let latestJob: IngestionJobDTO | null = null;
    if (deleted.workspaceId && deleted.workspaceStatus === "active") {
      try {
        const prepared = await prepareWorkspaceAiAnalysis(
          sessionUser,
          deleted.workspaceId,
          "update"
        );
        latestJob = prepared.job;
        if (prepared.dispatch) {
          const dispatchFn = prepared.dispatch;
          after(async () => {
            try {
              await dispatchFn();
            } catch (dispatchErr) {
              console.error("[api/onboarding/upload] post-delete AI dispatch warning", dispatchErr);
            }
          });
        }
      } catch (aiErr) {
        console.error("[api/onboarding/upload] post-delete AI queue warning", aiErr);
      }
    }

    const state = await getOnboardingState(sessionUser);
    revalidatePath("/dashboard");
    revalidatePath("/onboarding");

    return NextResponse.json(
      {
        deletedId: sourceId,
        workspace: state.workspace,
        dataSources: state.dataSources,
        latestJob: latestJob ?? state.latestJob,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[api/onboarding/upload] DELETE failed", error);
    return NextResponse.json(
      { error: "Unable to remove document right now." },
      { status: 500 }
    );
  }
}

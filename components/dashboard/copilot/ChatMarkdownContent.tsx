"use client";

import React, { useMemo } from "react";

interface ChatMarkdownContentProps {
  content: string;
  isStreaming?: boolean;
}

type BlockNode =
  | { type: "heading"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "paragraph"; lines: string[] };

/**
 * Strips raw Markdown formatting symbols (`**`, `*`, `#`, `` ` ``) cleanly so
 * copied answers paste naturally into WhatsApp, email, or business reports.
 */
export function stripMarkdownForCopy(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => !/^\s*[-*_]{3,}\s*$/.test(line))
    .map((line) => {
      let next = line.replace(/^\s*#{1,6}\s+/, "");
      next = next.replace(/^(\s*)(?:\*(?!\*)|•)\s+/, "$1- ");
      next = next.replace(/\*\*([^*]+)\*\*/g, "$1");
      next = next.replace(/__([^_]+)__/g, "$1");
      next = next.replace(/`([^`]+)`/g, "$1");
      next = next.replace(/\*/g, "");
      return next.replace(/#+$/, "").trimEnd();
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Pure React inline tokenizer (zero `dangerouslySetInnerHTML`, 100% XSS-safe).
 * Renders `**bold**`, `__bold__`, and `` `code` `` cleanly while stripping any
 * dangling or stray `*` / heading `#` tokens—even mid-stream before closing tags arrive.
 */
function renderInlineNodes(
  rawLine: string,
  keyPrefix: string,
  isStreaming: boolean
): React.ReactNode[] {
  // Normalize single-asterisk emphasis (`*kata*`) to plain text while preserving `**bold**`
  let text = rawLine.replace(
    /(?<!\*)\*(?!\*)([^*\n]+?)(?<!\*)\*(?!\*)/g,
    "$1"
  );

  // If streaming ends on a dangling partial `**` or `*` at the very tail, hide it cleanly
  if (isStreaming) {
    text = text.replace(/\*+$/, "");
  }

  const nodes: React.ReactNode[] = [];
  // Match complete **bold**, complete __bold__, complete `code`, OR an in-flight unclosed **bold
  const tokenRegex =
    /\*\*([^*\n]+?)\*\*|__([^_\n]+?)__|`([^`\n]+?)`|\*\*([^*\n]+)$/g;

  let lastIndex = 0;
  let tokenIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      const plain = text.slice(lastIndex, match.index).replace(/\*/g, "");
      if (plain) {
        nodes.push(
          <React.Fragment key={`${keyPrefix}-t-${tokenIdx++}`}>
            {plain}
          </React.Fragment>
        );
      }
    }

    const boldText = match[1] ?? match[2] ?? match[4];
    const codeText = match[3];

    if (boldText !== undefined) {
      const cleanBold = boldText.replace(/\*/g, "");
      if (cleanBold) {
        nodes.push(
          <strong
            key={`${keyPrefix}-b-${tokenIdx++}`}
            className="font-semibold text-[var(--jv-text)]"
          >
            {cleanBold}
          </strong>
        );
      }
    } else if (codeText !== undefined) {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${tokenIdx++}`}
          className="rounded-md bg-[var(--jv-well)] px-1.5 py-0.5 font-mono text-[0.86em] font-semibold text-[var(--jv-text)]"
        >
          {codeText}
        </code>
      );
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    const tail = text.slice(lastIndex).replace(/\*/g, "");
    if (tail) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-e-${tokenIdx++}`}>
          {tail}
        </React.Fragment>
      );
    }
  }

  return nodes;
}

function parseBlocks(rawContent: string, isStreaming: boolean): BlockNode[] {
  const normalized = rawContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");
  const blocks: BlockNode[] = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Skip blank lines & horizontal rules (`---`, `***`, `___`)
    if (!trimmed || /^[-*_]{3,}$/.test(trimmed)) {
      i += 1;
      continue;
    }

    // Hide bare in-flight heading prefix (`#`, `##`, `###`) while streaming
    if (isStreaming && /^#{1,6}$/.test(trimmed)) {
      i += 1;
      continue;
    }

    // Markdown heading (`### Ringkasan`) -> clean bold heading without `#`
    const headingMatch = trimmed.match(/^#{1,6}\s+(.*)$/);
    if (headingMatch) {
      const headingText = headingMatch[1]
        .trim()
        .replace(/#+$/, "")
        .trim()
        .replace(/^\*\*(.+)\*\*$/, "$1")
        .trim();
      if (headingText) {
        blocks.push({ type: "heading", text: headingText });
      }
      i += 1;
      continue;
    }

    // Standalone bold section title line (`**Strategi Utama:**`) -> clean heading
    const standaloneBoldMatch = trimmed.match(/^\*\*([^*\n]{2,90})\*\*:?$/);
    if (standaloneBoldMatch) {
      blocks.push({ type: "heading", text: standaloneBoldMatch[1].trim() });
      i += 1;
      continue;
    }

    // Unordered list (`- item`, `* item`, `• item`)
    const ulMatch = trimmed.match(/^(?:[-•]|\*(?!\*))\s+(.*)$/);
    if (ulMatch) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = cur.match(/^(?:[-•]|\*(?!\*))\s+(.*)$/);
        if (!m) break;
        const itemText = m[1].trim();
        if (itemText) items.push(itemText);
        i += 1;
      }
      if (items.length > 0) {
        blocks.push({ type: "ul", items });
      }
      continue;
    }

    // Ordered list (`1. item`, `2) item`)
    const olMatch = trimmed.match(/^\d+[.)]\s+(.*)$/);
    if (olMatch) {
      const items: string[] = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = cur.match(/^\d+[.)]\s+(.*)$/);
        if (!m) break;
        const itemText = m[1].trim();
        if (itemText) items.push(itemText);
        i += 1;
      }
      if (items.length > 0) {
        blocks.push({ type: "ol", items });
      }
      continue;
    }

    // Regular paragraph lines until next block boundary
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i].trim();
      if (
        !cur ||
        /^[-*_]{3,}$/.test(cur) ||
        /^#{1,6}(?:\s+|$)/.test(cur) ||
        /^\*\*[^*\n]{2,90}\*\*:?$/.test(cur) ||
        /^(?:[-•]|\*(?!\*))\s+/.test(cur) ||
        /^\d+[.)]\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", lines: paraLines });
    }
  }

  return blocks;
}

/**
 * Renders Copilot Agent responses with crisp typography: automatic bolding for
 * key metrics/headings, structured bullet & numbered lists, and zero raw `*` or `#`.
 */
export function ChatMarkdownContent({
  content,
  isStreaming = false,
}: ChatMarkdownContentProps) {
  const blocks = useMemo(
    () => parseBlocks(content, isStreaming),
    [content, isStreaming]
  );

  if (blocks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2.5 text-[14.5px] leading-relaxed text-[var(--jv-text)] [overflow-wrap:anywhere] sm:text-[15px]">
      {blocks.map((block, bIdx) => {
        if (block.type === "heading") {
          return (
            <h4
              key={`h-${bIdx}`}
              className={`text-[14.5px] font-bold tracking-tight text-[var(--jv-text)] sm:text-[15px] ${
                bIdx > 0 ? "pt-1" : ""
              }`}
            >
              {renderInlineNodes(block.text, `h-${bIdx}`, isStreaming)}
            </h4>
          );
        }

        if (block.type === "ul") {
          return (
            <ul
              key={`ul-${bIdx}`}
              className="m-0 list-disc space-y-1.5 pl-5 marker:text-[var(--jv-primary)]"
            >
              {block.items.map((item, idx) => (
                <li key={`ul-${bIdx}-${idx}`} className="pl-0.5">
                  {renderInlineNodes(item, `ul-${bIdx}-${idx}`, isStreaming)}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol
              key={`ol-${bIdx}`}
              className="m-0 list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-[var(--jv-primary)]"
            >
              {block.items.map((item, idx) => (
                <li key={`ol-${bIdx}-${idx}`} className="pl-0.5">
                  {renderInlineNodes(item, `ol-${bIdx}-${idx}`, isStreaming)}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={`p-${bIdx}`} className="m-0">
            {block.lines.map((line, lIdx) => (
              <React.Fragment key={`p-${bIdx}-${lIdx}`}>
                {lIdx > 0 && <br />}
                {renderInlineNodes(line, `p-${bIdx}-${lIdx}`, isStreaming)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

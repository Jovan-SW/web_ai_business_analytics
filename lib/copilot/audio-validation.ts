function startsWithBytes(buf: Uint8Array, bytes: readonly number[], offset = 0): boolean {
  if (buf.length < offset + bytes.length) return false;
  for (let i = 0; i < bytes.length; i++) {
    if (buf[offset + i] !== bytes[i]) return false;
  }
  return true;
}

/**
 * Verifies the uploaded voice clip's container signature matches its declared
 * (normalized) audio MIME type, so arbitrary binaries renamed to `audio/*`
 * are never forwarded to the paid transcription model.
 */
export function hasValidAudioMagicBytes(buf: Uint8Array, normalizedMime: string): boolean {
  if (buf.length < 4) return false;
  switch (normalizedMime) {
    case "audio/webm":
      return startsWithBytes(buf, [0x1a, 0x45, 0xdf, 0xa3]);
    case "audio/ogg":
      return startsWithBytes(buf, [0x4f, 0x67, 0x67, 0x53]);
    case "audio/wav":
      return (
        startsWithBytes(buf, [0x52, 0x49, 0x46, 0x46]) &&
        startsWithBytes(buf, [0x57, 0x41, 0x56, 0x45], 8)
      );
    case "audio/mp4":
      return startsWithBytes(buf, [0x66, 0x74, 0x79, 0x70], 4);
    case "audio/mpeg":
      return (
        startsWithBytes(buf, [0x49, 0x44, 0x33]) ||
        (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)
      );
    default:
      return false;
  }
}

/**
 * Sniffs a verified audio container MIME type purely from binary magic bytes.
 * Used ONLY when a mobile browser/WebView omits `File.type` (empty or `application/octet-stream`).
 */
export function detectAudioMimeFromMagicBytes(buf: Uint8Array): string | null {
  const candidates = [
    "audio/webm",
    "audio/mp4",
    "audio/ogg",
    "audio/wav",
    "audio/mpeg",
  ] as const;
  for (const mime of candidates) {
    if (hasValidAudioMagicBytes(buf, mime)) return mime;
  }
  return null;
}

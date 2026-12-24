import crypto from "crypto";

export type FileKind = "preview" | "final";

export const FILE_LIMITS_BYTES: Record<FileKind, number> = {
  preview: 100 * 1024 * 1024, // 100 MB
  final: 500 * 1024 * 1024, // 500 MB
};

export const ALLOWED_MIME_TYPES: Record<FileKind, readonly string[]> = {
  preview: [
    "video/mp4",
    "video/webm",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
  ],
  final: [
    "video/mp4",
    "video/quicktime",
    "video/webm",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "application/zip",
    "application/x-zip-compressed",
    "image/vnd.adobe.photoshop",
  ],
};

export const SIGNED_DOWNLOAD_TTL_SECONDS = 300; // 5 minutes

export function validateUploadMetadata(kind: FileKind, mimeType: string, sizeBytes: number): { valid: true } | { valid: false; reason: string } {
  if (!ALLOWED_MIME_TYPES[kind].includes(mimeType)) {
    return { valid: false, reason: `File type '${mimeType}' is not allowed for ${kind} uploads.` };
  }
  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { valid: false, reason: "File cannot be empty." };
  }
  if (sizeBytes > FILE_LIMITS_BYTES[kind]) {
    const maxMb = Math.round(FILE_LIMITS_BYTES[kind] / (1024 * 1024));
    return { valid: false, reason: `File exceeds the ${maxMb} MB limit for ${kind} uploads.` };
  }
  return { valid: true };
}

export function buildSafeStoragePath(freelancerId: string, dealId: string, kind: FileKind, originalFileName: string): string {
  const safeExtMatch = originalFileName.toLowerCase().match(/\.([a-z0-9]{1,8})$/);
  const ext = safeExtMatch?.[1] ?? "bin";
  const randomId = crypto.randomUUID();
  return `${freelancerId}/${dealId}/${kind}/${randomId}.${ext}`;
}

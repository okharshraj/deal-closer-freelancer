import { describe, expect, it } from "vitest";
import {
  buildSafeStoragePath,
  FILE_LIMITS_BYTES,
  SIGNED_DOWNLOAD_TTL_SECONDS,
  validateUploadMetadata,
} from "@/lib/storage/files";
import { maskClientName, buildWhatsAppShareUrl } from "@/lib/utils";
import { canRequestRevision, canUnlockFinalFile } from "@/lib/domain/state-machine";

describe("Phase 4 — Private File Storage & Upload Validation", () => {
  it("accepts allowed MIME types within size limits", () => {
    expect(validateUploadMetadata("preview", "video/mp4", 10 * 1024 * 1024).valid).toBe(true);
    expect(validateUploadMetadata("final", "application/zip", 150 * 1024 * 1024).valid).toBe(true);
  });

  it("rejects executable or disallowed MIME types", () => {
    expect(validateUploadMetadata("preview", "application/x-msdownload", 1024).valid).toBe(false);
    expect(validateUploadMetadata("final", "text/html", 1024).valid).toBe(false);
    expect(validateUploadMetadata("preview", "application/zip", 1024).valid).toBe(false);
  });

  it("rejects empty and oversized uploads", () => {
    expect(validateUploadMetadata("preview", "image/png", 0).valid).toBe(false);
    expect(validateUploadMetadata("preview", "video/mp4", FILE_LIMITS_BYTES.preview + 1).valid).toBe(false);
    expect(validateUploadMetadata("final", "video/mp4", FILE_LIMITS_BYTES.final + 1).valid).toBe(false);
  });

  it("generates unguessable random object paths preserving safe extension", () => {
    const p1 = buildSafeStoragePath("freelancer-1", "deal-1", "final", "../../secret_cut.MP4");
    const p2 = buildSafeStoragePath("freelancer-1", "deal-1", "final", "../../secret_cut.MP4");
    expect(p1).not.toBe(p2);
    expect(p1).not.toContain("..");
    expect(p1).not.toContain("secret_cut");
    expect(p1.endsWith(".mp4")).toBe(true);
    expect(SIGNED_DOWNLOAD_TTL_SECONDS).toBe(300);
  });
});

describe("Phase 4 & 5 — Revisions, Unlock Gate & Privacy Projections", () => {
  it("enforces agreed revision allowance strictly", () => {
    expect(
      canRequestRevision({
        status: "review",
        acceptedTermsHash: "hash",
        advanceCaptured: true,
        balanceCaptured: false,
        hasPreviewFile: true,
        hasFinalFile: true,
        revisionLimit: 2,
        revisionsUsed: 1,
      }).allowed
    ).toBe(true);

    expect(
      canRequestRevision({
        status: "review",
        acceptedTermsHash: "hash",
        advanceCaptured: true,
        balanceCaptured: false,
        hasPreviewFile: true,
        hasFinalFile: true,
        revisionLimit: 2,
        revisionsUsed: 2,
      }).allowed
    ).toBe(false);
  });

  it("keeps final files locked until completed with verified balance capture", () => {
    expect(canUnlockFinalFile({ status: "review", balanceCaptured: false, hasFinalFile: true })).toBe(false);
    expect(canUnlockFinalFile({ status: "balance_due", balanceCaptured: false, hasFinalFile: true })).toBe(false);
    expect(canUnlockFinalFile({ status: "completed", balanceCaptured: false, hasFinalFile: true })).toBe(false);
    expect(canUnlockFinalFile({ status: "completed", balanceCaptured: true, hasFinalFile: false })).toBe(false);
    expect(canUnlockFinalFile({ status: "completed", balanceCaptured: true, hasFinalFile: true })).toBe(true);
  });

  it("masks client names for public receipt verification and encodes wa.me links", () => {
    expect(maskClientName("Rohan Verma")).toBe("R**** V.");
    expect(maskClientName("Ananya")).toBe("A****");
    const wa = buildWhatsAppShareUrl("Brand Logo", "https://example.com/d/tok", "₹4,000");
    expect(wa.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(wa)).toContain("₹4,000");
  });
});

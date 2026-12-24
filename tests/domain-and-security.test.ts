import { describe, expect, it } from "vitest";
import { computeSplitFromPercent, formatPaise, rupeesToPaise } from "@/lib/domain/money";
import {
  canActivateDeal,
  canApprovePreview,
  canCompleteDeal,
  canEditCommercialTerms,
  canPublishDeal,
  canRequestRevision,
  canSubmitForReview,
  canUnlockFinalFile,
  type DealTransitionContext,
} from "@/lib/domain/state-machine";
import {
  computeHmacSha256Hex,
  decryptSecret,
  encryptSecret,
  generateOtpCode,
  generatePublicToken,
  generateReceiptCode,
  generateSalt,
  hashCanonicalTerms,
  hashOtp,
  safeEqualHex,
  signReceipt,
  verifyRazorpayWebhookSignature,
  verifyReceiptSignature,
} from "@/lib/security/crypto";
import { maskClientName } from "@/lib/utils";

const baseCtx: DealTransitionContext = {
  status: "draft",
  acceptedTermsHash: null,
  advanceCaptured: false,
  balanceCaptured: false,
  hasPreviewFile: false,
  hasFinalFile: false,
  revisionLimit: 2,
  revisionsUsed: 0,
};

describe("Money (integer paise)", () => {
  it("converts rupees to exact integer paise and formats INR", () => {
    expect(rupeesToPaise(10000)).toBe(1_000_000);
    expect(formatPaise(1_000_000)).toBe("₹10,000");
    expect(formatPaise(250050)).toBe("₹2,500.50");
  });

  it("computes advance and balance split summing exactly to total", () => {
    const split = computeSplitFromPercent(1_000_000, 40);
    expect(split.advancePaise).toBe(400_000);
    expect(split.balancePaise).toBe(600_000);
    expect(split.advancePaise + split.balancePaise).toBe(split.totalPaise);
  });

  it("rejects out-of-range totals and invalid percentages", () => {
    expect(() => computeSplitFromPercent(500, 40)).toThrow();
    expect(() => computeSplitFromPercent(1_000_000, 5)).toThrow();
    expect(() => rupeesToPaise(-100)).toThrow();
  });
});

describe("Deal State Machine", () => {
  it("follows valid lifecycle transitions", () => {
    expect(canPublishDeal(baseCtx).allowed).toBe(true);
    expect(
      canActivateDeal({
        ...baseCtx,
        status: "sent",
        acceptedTermsHash: "abc123",
        advanceCaptured: true,
      }).allowed
    ).toBe(true);
    expect(
      canSubmitForReview({
        ...baseCtx,
        status: "active",
        hasPreviewFile: true,
        hasFinalFile: true,
      }).allowed
    ).toBe(true);
    expect(
      canApprovePreview({
        ...baseCtx,
        status: "review",
        hasPreviewFile: true,
        hasFinalFile: true,
      }).allowed
    ).toBe(true);
    expect(
      canCompleteDeal({
        ...baseCtx,
        status: "balance_due",
        hasPreviewFile: true,
        hasFinalFile: true,
        balanceCaptured: true,
      }).allowed
    ).toBe(true);
  });

  it("blocks invalid shortcuts and enforces invariants", () => {
    // Cannot activate without terms acceptance or captured advance
    expect(canActivateDeal({ ...baseCtx, status: "sent", advanceCaptured: true }).allowed).toBe(false);
    expect(canActivateDeal({ ...baseCtx, status: "sent", acceptedTermsHash: "hash", advanceCaptured: false }).allowed).toBe(false);

    // Cannot enter review without BOTH preview and final files
    expect(canSubmitForReview({ ...baseCtx, status: "active", hasPreviewFile: true, hasFinalFile: false }).allowed).toBe(false);
    expect(canSubmitForReview({ ...baseCtx, status: "active", hasPreviewFile: false, hasFinalFile: true }).allowed).toBe(false);

    // Cannot exceed revision limit
    expect(canRequestRevision({ ...baseCtx, status: "review", revisionLimit: 2, revisionsUsed: 1 }).allowed).toBe(true);
    expect(canRequestRevision({ ...baseCtx, status: "review", revisionLimit: 2, revisionsUsed: 2 }).allowed).toBe(false);

    // Cannot unlock final file before verified completion
    expect(canUnlockFinalFile({ status: "balance_due", balanceCaptured: false, hasFinalFile: true })).toBe(false);
    expect(canUnlockFinalFile({ status: "completed", balanceCaptured: false, hasFinalFile: true })).toBe(false);
    expect(canUnlockFinalFile({ status: "completed", balanceCaptured: true, hasFinalFile: true })).toBe(true);

    // Commercial terms become immutable after acceptance
    expect(canEditCommercialTerms(null)).toBe(true);
    expect(canEditCommercialTerms("sha256-hash")).toBe(false);
  });
});

describe("Security, OTP, Webhook HMAC & Encryption", () => {
  it("generates unguessable tokens and 6-digit OTP hashes", () => {
    const t1 = generatePublicToken();
    const t2 = generatePublicToken();
    expect(t1.length).toBeGreaterThanOrEqual(32);
    expect(t1).not.toBe(t2);

    const code = generateOtpCode();
    expect(code).toMatch(/^\d{6}$/);
    const salt = generateSalt();
    const hash = hashOtp(code, salt, "test-pepper");
    expect(hash).not.toContain(code);
    expect(safeEqualHex(hash, hashOtp(code, salt, "test-pepper"))).toBe(true);
    expect(safeEqualHex(hash, hashOtp("000000", salt, "test-pepper"))).toBe(false);
  });

  it("verifies Razorpay webhook HMAC-SHA256 on exact raw body", () => {
    const secret = "whsec_test_secret_12345";
    const rawBody = '{"event":"payment.captured","payload":{"payment":{"entity":{"amount":400000}}}}';
    const validSig = computeHmacSha256Hex(rawBody, secret);

    expect(verifyRazorpayWebhookSignature(rawBody, validSig, secret)).toBe(true);
    expect(verifyRazorpayWebhookSignature(rawBody + " ", validSig, secret)).toBe(false);
    expect(verifyRazorpayWebhookSignature(rawBody, "deadbeef", secret)).toBe(false);
    expect(verifyRazorpayWebhookSignature(rawBody, null, secret)).toBe(false);
  });

  it("detects receipt tampering via HMAC", () => {
    const secret = "receipt_hmac_secret";
    const fields = {
      code: generateReceiptCode(),
      dealRef: "DC-AB12CD34",
      totalPaise: 1_000_000,
      advancePaise: 400_000,
      balancePaise: 600_000,
      freelancerBusinessName: "Harsh Edits",
      maskedClientName: maskClientName("Rohan Verma"),
      issuedAtIso: "2026-12-24T12:00:00.000Z",
    };
    const hmac = signReceipt(fields, secret);
    expect(verifyReceiptSignature(fields, hmac, secret)).toBe(true);
    expect(verifyReceiptSignature({ ...fields, totalPaise: 900_000 }, hmac, secret)).toBe(false);
  });

  it("encrypts and decrypts secrets with AES-256-GCM and rejects tampering", () => {
    const key = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
    const encoded = encryptSecret("rzp_oauth_token_example", key);
    expect(encoded.startsWith("v1:")).toBe(true);
    expect(decryptSecret(encoded, key)).toBe("rzp_oauth_token_example");

    const tampered = encoded.slice(0, -2) + (encoded.endsWith("aa") ? "bb" : "aa");
    expect(() => decryptSecret(tampered, key)).toThrow();
  });

  it("hashes canonical terms consistently regardless of key order", () => {
    const h1 = hashCanonicalTerms({ b: 2, a: { d: 4, c: 3 } });
    const h2 = hashCanonicalTerms({ a: { c: 3, d: 4 }, b: 2 });
    expect(h1).toBe(h2);
  });
});

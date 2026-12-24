import { describe, expect, it } from "vitest";
import { computeHmacSha256Hex, safeEqualHex } from "@/lib/security/crypto";

// Pure logic mirror test for acceptance proof verification (avoids importing server-only guard in Vitest).
function signProof(dealId: string, email: string, secret: string, ttlMs = 60_000): string {
  const payload = Buffer.from(JSON.stringify({ dealId, email: email.toLowerCase(), exp: Date.now() + ttlMs })).toString("base64url");
  return `${payload}.${computeHmacSha256Hex(payload, secret)}`;
}

function verifyProof(token: string, expectedDealId: string, secret: string): boolean {
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return false;
  if (!safeEqualHex(computeHmacSha256Hex(payloadB64, secret), sig)) return false;
  const data = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
    dealId: string;
    exp: number;
  };
  return data.dealId === expectedDealId && Date.now() <= data.exp;
}

describe("Phase 2 — Acceptance Proof Token Security", () => {
  const secret = "test-otp-pepper-secret-0123456789";

  it("verifies a valid proof token for the matching deal", () => {
    const token = signProof("deal-uuid-1", "client@example.com", secret);
    expect(verifyProof(token, "deal-uuid-1", secret)).toBe(true);
  });

  it("rejects cross-deal proof replay", () => {
    const token = signProof("deal-uuid-1", "client@example.com", secret);
    expect(verifyProof(token, "deal-uuid-2", secret)).toBe(false);
  });

  it("rejects expired proof tokens", () => {
    const token = signProof("deal-uuid-1", "client@example.com", secret, -1000);
    expect(verifyProof(token, "deal-uuid-1", secret)).toBe(false);
  });

  it("rejects tampered proof payload or signature", () => {
    const token = signProof("deal-uuid-1", "client@example.com", secret);
    const [payload, sig] = token.split(".");
    expect(verifyProof(`${payload}x.${sig}`, "deal-uuid-1", secret)).toBe(false);
    expect(verifyProof(`${payload}.${sig?.slice(0, -1)}0`, "deal-uuid-1", secret)).toBe(false);
  });
});

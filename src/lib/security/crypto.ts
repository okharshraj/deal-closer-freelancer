import crypto from "crypto";

/**
 * Cryptographic helpers for tokens, OTP hashing, receipt HMAC, and AES-256-GCM encryption.
 * Server-side only — never import into client components.
 */

export function generatePublicToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export function generateReceiptCode(): string {
  return `DCR-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function generateSalt(bytes = 16): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashOtp(otp: string, salt: string, pepper: string): string {
  return crypto.createHash("sha256").update(`${salt}:${otp}:${pepper}`).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
  } catch {
    return false;
  }
}

export function hashCanonicalTerms(snapshot: Record<string, unknown>): string {
  const canonical = JSON.stringify(sortKeysDeep(snapshot));
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    return Object.keys(value as Record<string, unknown>)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = sortKeysDeep((value as Record<string, unknown>)[key]);
        return acc;
      }, {});
  }
  return value;
}

export function computeHmacSha256Hex(payload: string, secret: string): string {
  if (!secret) throw new Error("HMAC secret must not be empty.");
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret || !rawBody) return false;
  const expected = computeHmacSha256Hex(rawBody, webhookSecret);
  return safeEqualHex(expected, signatureHeader.trim().toLowerCase());
}

export interface ReceiptHmacFields {
  code: string;
  dealRef: string;
  totalPaise: number;
  advancePaise: number;
  balancePaise: number;
  freelancerBusinessName: string;
  maskedClientName: string;
  issuedAtIso: string;
}

export function signReceipt(fields: ReceiptHmacFields, secret: string): string {
  const payload = [
    fields.code,
    fields.dealRef,
    fields.totalPaise,
    fields.advancePaise,
    fields.balancePaise,
    fields.freelancerBusinessName,
    fields.maskedClientName,
    fields.issuedAtIso,
  ].join("|");
  return computeHmacSha256Hex(payload, secret);
}

export function verifyReceiptSignature(fields: ReceiptHmacFields, providedHmac: string, secret: string): boolean {
  const expected = signReceipt(fields, secret);
  return safeEqualHex(expected, providedHmac);
}

function parseHexKey32(hexKey: string): Buffer {
  const buf = Buffer.from(hexKey, "hex");
  if (buf.length !== 32) {
    throw new Error("APP_ENCRYPTION_KEY must be a 32-byte (64-char) hex string.");
  }
  return buf;
}

/**
 * AES-256-GCM authenticated encryption with version prefix (v1:iv:tag:ciphertext).
 */
export function encryptSecret(plaintext: string, hexKey: string): string {
  const key = parseHexKey32(hexKey);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

export function decryptSecret(encoded: string, hexKey: string): string {
  const parts = encoded.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") {
    throw new Error("Unsupported ciphertext format.");
  }
  const key = parseHexKey32(hexKey);
  const iv = Buffer.from(parts[1] ?? "", "hex");
  const tag = Buffer.from(parts[2] ?? "", "hex");
  const ciphertext = Buffer.from(parts[3] ?? "", "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}

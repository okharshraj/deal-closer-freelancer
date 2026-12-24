import "server-only";
import { NextResponse } from "next/server";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { computeHmacSha256Hex, safeEqualHex } from "@/lib/security/crypto";

export interface AuthenticatedContext {
  userId: string;
  email: string;
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
}

/**
 * Verifies the current freelancer session for protected API routes.
 * Returns a typed error response when unconfigured or unauthenticated.
 */
export async function requireFreelancer(): Promise<
  { ok: true; ctx: AuthenticatedContext } | { ok: false; response: NextResponse }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and keys to .env.local." },
        { status: 503 }
      ),
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
    };
  }

  return {
    ok: true,
    ctx: {
      userId: user.id,
      email: user.email ?? "",
      supabase,
    },
  };
}

/**
 * Issues a short-lived (15 min) HMAC-signed token proving client email OTP verification
 * for a specific deal ID and email address. Never relies on client-side boolean flags.
 */
export function signAcceptanceProof(dealId: string, email: string, secret: string, ttlMs = 15 * 60 * 1000): string {
  const exp = Date.now() + ttlMs;
  const payload = Buffer.from(JSON.stringify({ dealId, email: email.toLowerCase(), exp })).toString("base64url");
  const sig = computeHmacSha256Hex(payload, secret);
  return `${payload}.${sig}`;
}

export function verifyAcceptanceProof(
  token: string,
  expectedDealId: string,
  secret: string
): { valid: true; email: string } | { valid: false; reason: string } {
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false, reason: "Malformed acceptance token." };
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return { valid: false, reason: "Malformed acceptance token." };

  const expectedSig = computeHmacSha256Hex(payloadB64, secret);
  if (!safeEqualHex(expectedSig, sig)) {
    return { valid: false, reason: "Invalid acceptance token signature." };
  }

  try {
    const data = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      dealId?: string;
      email?: string;
      exp?: number;
    };
    if (!data.dealId || !data.email || !data.exp) {
      return { valid: false, reason: "Incomplete acceptance token." };
    }
    if (data.dealId !== expectedDealId) {
      return { valid: false, reason: "Acceptance token does not match this deal." };
    }
    if (Date.now() > data.exp) {
      return { valid: false, reason: "Email verification expired. Please request a new OTP." };
    }
    return { valid: true, email: data.email };
  } catch {
    return { valid: false, reason: "Corrupted acceptance token." };
  }
}

export function getOtpPepper(): string {
  const pepper = process.env.OTP_PEPPER_SECRET;
  if (!pepper) {
    throw new Error("OTP_PEPPER_SECRET is not configured on the server.");
  }
  return pepper;
}

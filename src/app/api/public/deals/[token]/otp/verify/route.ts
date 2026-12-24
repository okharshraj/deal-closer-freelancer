import { NextResponse, type NextRequest } from "next/server";
import { otpVerifySchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { hashOtp, safeEqualHex } from "@/lib/security/crypto";
import { getOtpPepper, signAcceptanceProof } from "@/lib/security/server-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token || token.length < 32) {
    return NextResponse.json({ error: "Invalid deal link." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(`otp:verify:${token}:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = otpVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid email and 6-digit code." }, { status: 400 });
  }

  const submittedEmail = parsed.data.email.toLowerCase();
  const admin = createSupabaseAdminClient();

  const { data: deal } = await admin
    .from("deals")
    .select("id, client_email, status, accepted_terms_hash")
    .eq("public_token", token)
    .maybeSingle();

  if (!deal || deal.client_email.toLowerCase() !== submittedEmail) {
    return NextResponse.json({ error: "Invalid deal or email." }, { status: 404 });
  }

  if (deal.status !== "sent" || deal.accepted_terms_hash) {
    return NextResponse.json({ error: "Deal is no longer awaiting acceptance." }, { status: 409 });
  }

  const { data: challenge } = await admin
    .from("email_otps")
    .select("id, otp_salt, otp_hash, attempts, max_attempts, expires_at, consumed_at, invalidated_at")
    .eq("deal_id", deal.id)
    .eq("email", submittedEmail)
    .is("consumed_at", null)
    .is("invalidated_at", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!challenge) {
    return NextResponse.json({ error: "No active OTP challenge found. Request a new code." }, { status: 404 });
  }

  if (new Date(challenge.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "OTP has expired. Please request a new code." }, { status: 410 });
  }

  if (challenge.attempts >= challenge.max_attempts) {
    return NextResponse.json({ error: "Maximum verification attempts reached. Request a new code." }, { status: 429 });
  }

  let pepper: string;
  try {
    pepper = getOtpPepper();
  } catch {
    return NextResponse.json({ error: "OTP service secret is not configured." }, { status: 503 });
  }

  const candidateHash = hashOtp(parsed.data.code, challenge.otp_salt, pepper);
  const valid = safeEqualHex(challenge.otp_hash, candidateHash);

  if (!valid) {
    const nextAttempts = challenge.attempts + 1;
    await admin
      .from("email_otps")
      .update({
        attempts: nextAttempts,
        invalidated_at: nextAttempts >= challenge.max_attempts ? new Date().toISOString() : null,
      })
      .eq("id", challenge.id);

    const remaining = Math.max(0, challenge.max_attempts - nextAttempts);
    return NextResponse.json(
      { error: remaining > 0 ? `Incorrect code. ${remaining} attempt(s) left.` : "Too many incorrect attempts. Request a new code." },
      { status: 401 }
    );
  }

  await admin
    .from("email_otps")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", challenge.id);

  await admin.from("deal_activity").insert({
    deal_id: deal.id,
    actor_type: "client",
    event_type: "client.otp_verified",
    summary: "Client verified email control via 6-digit OTP.",
  });

  const acceptanceProof = signAcceptanceProof(deal.id, submittedEmail, pepper);
  return NextResponse.json({ ok: true, acceptanceProof });
}

import { NextResponse, type NextRequest } from "next/server";
import { otpSendSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { generateOtpCode, generateSalt, hashOtp } from "@/lib/security/crypto";
import { getOtpPepper } from "@/lib/security/server-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/email/resend";

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes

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
  const rl = checkRateLimit(`otp:send:${token}:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many OTP requests. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = otpSendSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const submittedEmail = parsed.data.email.toLowerCase();
  const admin = createSupabaseAdminClient();

  const { data: deal, error } = await admin
    .from("deals")
    .select("id, client_email, project_title, status, accepted_terms_hash")
    .eq("public_token", token)
    .maybeSingle();

  if (error || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (deal.status !== "sent" || deal.accepted_terms_hash) {
    return NextResponse.json({ error: "This deal is not accepting new OTP verifications." }, { status: 409 });
  }

  // Must match the intended client email on the deal.
  if (deal.client_email.toLowerCase() !== submittedEmail) {
    return NextResponse.json({ error: "This email does not match the client email on this deal." }, { status: 403 });
  }

  let pepper: string;
  try {
    pepper = getOtpPepper();
  } catch {
    return NextResponse.json({ error: "OTP service secret is not configured." }, { status: 503 });
  }

  // Invalidate any previously active OTPs for this deal & email.
  await admin
    .from("email_otps")
    .update({ invalidated_at: new Date().toISOString() })
    .eq("deal_id", deal.id)
    .is("consumed_at", null)
    .is("invalidated_at", null);

  const otpCode = generateOtpCode();
  const salt = generateSalt();
  const otpHash = hashOtp(otpCode, salt, pepper);
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString();

  const { error: insertErr } = await admin.from("email_otps").insert({
    deal_id: deal.id,
    email: submittedEmail,
    otp_salt: salt,
    otp_hash: otpHash,
    attempts: 0,
    max_attempts: 5,
    expires_at: expiresAt,
  });

  if (insertErr) {
    return NextResponse.json({ error: "Could not create OTP challenge." }, { status: 500 });
  }

  // NEVER log otpCode. Send only via configured transactional email provider.
  const emailResult = await sendEmail({
    to: submittedEmail,
    subject: `Your Deal Closer verification code for "${deal.project_title}"`,
    text: `Your 6-digit verification code is ${otpCode}. It expires in 10 minutes. If you did not request this, you can safely ignore this email.`,
    html: `<div style="font-family:Inter,system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#0f172a">
      <h2 style="margin:0 0 12px;font-size:18px">Verify your email to review terms</h2>
      <p style="margin:0 0 16px;font-size:14px;color:#475569">Use this 6-digit code for <strong>${deal.project_title}</strong>. It expires in 10 minutes.</p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;padding:16px;background:#f1f5f9;border-radius:8px;text-align:center">${otpCode}</div>
      <p style="margin:16px 0 0;font-size:12px;color:#64748b">Email OTP confirms email control and acceptance activity. Do not share this code with anyone.</p>
    </div>`,
  });

  if (!emailResult.sent) {
    return NextResponse.json(
      { error: emailResult.reason ?? "Email provider could not deliver OTP." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true, expiresInSeconds: OTP_TTL_MS / 1000 });
}

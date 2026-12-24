import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { hashCanonicalTerms } from "@/lib/security/crypto";
import { getOtpPepper, verifyAcceptanceProof } from "@/lib/security/server-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";

const acceptSchema = z.object({
  acceptanceProof: z.string().min(10),
  accepted: z.literal(true, { errorMap: () => ({ message: "Explicit acceptance is required." }) }),
});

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = acceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Explicit acceptance and valid OTP verification are required." }, { status: 400 });
  }

  let pepper: string;
  try {
    pepper = getOtpPepper();
  } catch {
    return NextResponse.json({ error: "Server secret is not configured." }, { status: 503 });
  }

  const admin = createSupabaseAdminClient();
  const { data: deal, error } = await admin
    .from("deals")
    .select(
      "id, deal_ref, client_name, client_email, project_title, description, scope, deliverables, due_date, currency, total_paise, advance_paise, balance_paise, revision_limit, cancellation_terms, terms_text, status, accepted_terms_hash"
    )
    .eq("public_token", token)
    .maybeSingle();

  if (error || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (deal.accepted_terms_hash) {
    return NextResponse.json(
      { ok: true, alreadyAccepted: true, termsHash: deal.accepted_terms_hash },
      { status: 200 }
    );
  }

  if (deal.status !== "sent") {
    return NextResponse.json({ error: "This deal is not open for acceptance." }, { status: 409 });
  }

  const proof = verifyAcceptanceProof(parsed.data.acceptanceProof, deal.id, pepper);
  if (!proof.valid || proof.email.toLowerCase() !== deal.client_email.toLowerCase()) {
    return NextResponse.json({ error: proof.valid ? "Email mismatch." : proof.reason }, { status: 401 });
  }

  const snapshot = {
    deal_ref: deal.deal_ref,
    client_name: deal.client_name,
    client_email: deal.client_email.toLowerCase(),
    project_title: deal.project_title,
    description: deal.description,
    scope: deal.scope,
    deliverables: deal.deliverables,
    due_date: deal.due_date,
    currency: deal.currency,
    total_paise: deal.total_paise,
    advance_paise: deal.advance_paise,
    balance_paise: deal.balance_paise,
    revision_limit: deal.revision_limit,
    cancellation_terms: deal.cancellation_terms,
    terms_text: deal.terms_text,
  };

  const termsHash = hashCanonicalTerms(snapshot);
  const acceptedAt = new Date().toISOString();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  const userAgent = request.headers.get("user-agent")?.slice(0, 500) || null;

  const { error: updateErr } = await admin
    .from("deals")
    .update({
      accepted_terms_snapshot: snapshot,
      accepted_terms_hash: termsHash,
      accepted_at: acceptedAt,
    })
    .eq("id", deal.id)
    .is("accepted_terms_hash", null);

  if (updateErr) {
    return NextResponse.json({ error: "Could not lock accepted terms." }, { status: 500 });
  }

  await admin.from("consents").insert({
    deal_id: deal.id,
    client_email: deal.client_email.toLowerCase(),
    terms_hash: termsHash,
    accepted_at: acceptedAt,
    ip_address: ip,
    user_agent: userAgent,
  });

  await admin.from("deal_activity").insert({
    deal_id: deal.id,
    actor_type: "client",
    event_type: "terms.accepted",
    summary: "Client accepted exact deal terms snapshot (locked immutably).",
    metadata: { terms_hash: termsHash },
  });

  return NextResponse.json({ ok: true, termsHash, acceptedAt });
}

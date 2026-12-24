import { NextResponse, type NextRequest } from "next/server";
import { revisionRequestSchema } from "@/lib/validation/schemas";
import { canRequestRevision } from "@/lib/domain/state-machine";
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = revisionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please describe the changes you need (min 5 characters)." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: deal } = await admin
    .from("deals")
    .select("id, status, accepted_terms_hash, revision_limit, revisions_used")
    .eq("public_token", token)
    .maybeSingle();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const check = canRequestRevision({
    status: deal.status,
    acceptedTermsHash: deal.accepted_terms_hash,
    advanceCaptured: true,
    balanceCaptured: false,
    hasPreviewFile: true,
    hasFinalFile: true,
    revisionLimit: deal.revision_limit,
    revisionsUsed: deal.revisions_used,
  });

  if (!check.allowed) {
    return NextResponse.json({ error: check.reason }, { status: 409 });
  }

  const nextNumber = deal.revisions_used + 1;

  const { error: revErr } = await admin.from("revisions").insert({
    deal_id: deal.id,
    revision_number: nextNumber,
    message: parsed.data.message,
  });

  if (revErr) {
    return NextResponse.json({ error: "Could not record revision request." }, { status: 500 });
  }

  await admin
    .from("deals")
    .update({ revisions_used: nextNumber })
    .eq("id", deal.id)
    .eq("revisions_used", deal.revisions_used);

  await admin.from("deal_activity").insert({
    deal_id: deal.id,
    actor_type: "client",
    event_type: "revision.requested",
    summary: `Revision ${nextNumber} of ${deal.revision_limit} requested by client.`,
  });

  return NextResponse.json({
    ok: true,
    revisionNumber: nextNumber,
    revisionsUsed: nextNumber,
    revisionsRemaining: Math.max(0, deal.revision_limit - nextNumber),
  });
}

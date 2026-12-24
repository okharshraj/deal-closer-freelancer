import { NextResponse, type NextRequest } from "next/server";
import { canApprovePreview } from "@/lib/domain/state-machine";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  const { token } = await context.params;
  if (!token || token.length < 32) {
    return NextResponse.json({ error: "Invalid deal link." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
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

  const [previewRes, finalRes] = await Promise.all([
    admin.from("files").select("id").eq("deal_id", deal.id).eq("kind", "preview").is("deleted_at", null).limit(1).maybeSingle(),
    admin.from("files").select("id").eq("deal_id", deal.id).eq("kind", "final").is("deleted_at", null).limit(1).maybeSingle(),
  ]);

  const check = canApprovePreview({
    status: deal.status,
    acceptedTermsHash: deal.accepted_terms_hash,
    advanceCaptured: true,
    balanceCaptured: false,
    hasPreviewFile: Boolean(previewRes.data),
    hasFinalFile: Boolean(finalRes.data),
    revisionLimit: deal.revision_limit,
    revisionsUsed: deal.revisions_used,
  });

  if (!check.allowed) {
    return NextResponse.json({ error: check.reason }, { status: 409 });
  }

  await admin.from("deals").update({ status: "balance_due" }).eq("id", deal.id).eq("status", "review");

  await admin.from("deal_activity").insert({
    deal_id: deal.id,
    actor_type: "client",
    event_type: "preview.approved",
    summary: "Client approved the preview. Deal moved to Balance Due.",
  });

  return NextResponse.json({ ok: true, status: "balance_due" });
}

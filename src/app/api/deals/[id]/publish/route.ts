import { NextResponse, type NextRequest } from "next/server";
import { requireFreelancer } from "@/lib/security/server-auth";
import { generatePublicToken } from "@/lib/security/crypto";
import { canPublishDeal } from "@/lib/domain/state-machine";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildWhatsAppShareUrl } from "@/lib/utils";
import { formatPaise } from "@/lib/domain/money";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: deal, error } = await auth.ctx.supabase
    .from("deals")
    .select("id, freelancer_id, status, project_title, advance_paise, accepted_terms_hash, revision_limit, revisions_used")
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .maybeSingle();

  if (error || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const check = canPublishDeal({
    status: deal.status,
    acceptedTermsHash: deal.accepted_terms_hash,
    advanceCaptured: false,
    balanceCaptured: false,
    hasPreviewFile: false,
    hasFinalFile: false,
    revisionLimit: deal.revision_limit,
    revisionsUsed: deal.revisions_used,
  });

  if (!check.allowed) {
    return NextResponse.json({ error: check.reason }, { status: 409 });
  }

  const publicToken = generatePublicToken(24);
  const admin = createSupabaseAdminClient();

  const { data: updated, error: updateErr } = await admin
    .from("deals")
    .update({
      status: "sent",
      public_token: publicToken,
      published_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .eq("status", "draft")
    .select("*")
    .single();

  if (updateErr || !updated) {
    return NextResponse.json({ error: "Failed to publish deal." }, { status: 500 });
  }

  await admin.from("deal_activity").insert({
    deal_id: id,
    actor_type: "freelancer",
    event_type: "deal.published",
    summary: "Deal published and shareable client link generated.",
  });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const shareUrl = `${baseUrl}/d/${publicToken}`;
  const whatsappUrl = buildWhatsAppShareUrl(deal.project_title, shareUrl, formatPaise(deal.advance_paise));

  return NextResponse.json({ deal: updated, shareUrl, whatsappUrl });
}

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireFreelancer } from "@/lib/security/server-auth";
import { canCancelDeal } from "@/lib/domain/state-machine";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const cancelSchema = z.object({
  reason: z.string().trim().max(500).optional().default(""),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = cancelSchema.safeParse(body);
  const reason = parsed.success ? parsed.data.reason : "";

  const { data: deal, error } = await auth.ctx.supabase
    .from("deals")
    .select("id, freelancer_id, status, accepted_terms_hash, revision_limit, revisions_used")
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .maybeSingle();

  if (error || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const check = canCancelDeal({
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

  const admin = createSupabaseAdminClient();
  const { data: updated, error: updateErr } = await admin
    .from("deals")
    .update({
      status: "cancelled",
      cancelled_at: new Date().toISOString(),
      cancellation_reason: reason || null,
    })
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .select("*")
    .single();

  if (updateErr || !updated) {
    return NextResponse.json({ error: "Failed to cancel deal." }, { status: 500 });
  }

  await admin.from("deal_activity").insert({
    deal_id: id,
    actor_type: "freelancer",
    event_type: "deal.cancelled",
    summary: reason ? `Deal cancelled: ${reason}` : "Deal cancelled by freelancer.",
  });

  return NextResponse.json({ deal: updated });
}

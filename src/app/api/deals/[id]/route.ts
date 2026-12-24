import { NextResponse, type NextRequest } from "next/server";
import { requireFreelancer } from "@/lib/security/server-auth";
import { createDealSchema } from "@/lib/validation/schemas";
import { computeSplitFromPercent, rupeesToPaise } from "@/lib/domain/money";
import { canEditCommercialTerms } from "@/lib/domain/state-machine";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: deal, error } = await auth.ctx.supabase
    .from("deals")
    .select("*")
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .maybeSingle();

  if (error || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  const [paymentsRes, filesRes, revisionsRes, consentsRes, activityRes] = await Promise.all([
    auth.ctx.supabase.from("payments").select("*").eq("deal_id", id).order("recorded_at", { ascending: false }),
    auth.ctx.supabase.from("files").select("id, kind, file_name, mime_type, size_bytes, version, uploaded_at, deleted_at").eq("deal_id", id).order("uploaded_at", { ascending: false }),
    auth.ctx.supabase.from("revisions").select("*").eq("deal_id", id).order("revision_number", { ascending: false }),
    auth.ctx.supabase.from("consents").select("id, client_email, terms_hash, accepted_at").eq("deal_id", id).order("accepted_at", { ascending: false }),
    auth.ctx.supabase.from("deal_activity").select("*").eq("deal_id", id).order("created_at", { ascending: false }).limit(50),
  ]);

  return NextResponse.json({
    deal,
    payments: paymentsRes.data ?? [],
    files: filesRes.data ?? [],
    revisions: revisionsRes.data ?? [],
    consents: consentsRes.data ?? [],
    activity: activityRes.data ?? [],
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;

  const { data: existing, error: fetchErr } = await auth.ctx.supabase
    .from("deals")
    .select("id, freelancer_id, status, accepted_terms_hash")
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .maybeSingle();

  if (fetchErr || !existing) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (existing.status !== "draft" || !canEditCommercialTerms(existing.accepted_terms_hash)) {
    return NextResponse.json(
      { error: "Only unaccepted draft deals can be edited. Create a new deal for scope or price changes." },
      { status: 409 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createDealSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const updates: Record<string, unknown> = {};

  if (input.clientName !== undefined) updates.client_name = input.clientName;
  if (input.clientEmail !== undefined) updates.client_email = input.clientEmail.toLowerCase();
  if (input.projectTitle !== undefined) updates.project_title = input.projectTitle;
  if (input.description !== undefined) updates.description = input.description;
  if (input.scope !== undefined) updates.scope = input.scope;
  if (input.deliverables !== undefined) updates.deliverables = input.deliverables;
  if (input.category !== undefined) updates.category = input.category;
  if (input.dueDate !== undefined) updates.due_date = input.dueDate || null;
  if (input.revisionLimit !== undefined) updates.revision_limit = input.revisionLimit;
  if (input.cancellationTerms !== undefined) updates.cancellation_terms = input.cancellationTerms;
  if (input.termsText !== undefined) updates.terms_text = input.termsText;

  if (input.totalRupees !== undefined && input.advancePercent !== undefined) {
    try {
      const split = computeSplitFromPercent(rupeesToPaise(input.totalRupees), input.advancePercent);
      updates.total_paise = split.totalPaise;
      updates.advance_paise = split.advancePaise;
      updates.balance_paise = split.balancePaise;
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid financial split." },
        { status: 400 }
      );
    }
  }

  const { data: updated, error: updateErr } = await auth.ctx.supabase
    .from("deals")
    .update(updates)
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .select("*")
    .single();

  if (updateErr || !updated) {
    return NextResponse.json({ error: "Failed to update draft deal." }, { status: 500 });
  }

  return NextResponse.json({ deal: updated });
}

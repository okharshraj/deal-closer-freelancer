import { NextResponse, type NextRequest } from "next/server";
import { requireFreelancer } from "@/lib/security/server-auth";
import { createDealSchema } from "@/lib/validation/schemas";
import { computeSplitFromPercent, rupeesToPaise } from "@/lib/domain/money";

export async function GET(request: NextRequest) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const search = searchParams.get("q")?.trim();
  const page = Math.max(1, Number(searchParams.get("page") ?? 1) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") ?? 20) || 20));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = auth.ctx.supabase
    .from("deals")
    .select(
      "id, deal_ref, public_token, client_name, client_email, project_title, category, total_paise, advance_paise, balance_paise, revision_limit, revisions_used, status, due_date, created_at, updated_at",
      { count: "exact" }
    )
    .eq("freelancer_id", auth.ctx.userId)
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status && status !== "all") {
    query = query.eq("status", status);
  }
  if (search) {
    query = query.or(`project_title.ilike.%${search}%,client_name.ilike.%${search}%,deal_ref.ilike.%${search}%`);
  }

  const { data, error, count } = await query;
  if (error) {
    return NextResponse.json({ error: "Failed to load deals." }, { status: 500 });
  }

  return NextResponse.json({
    deals: data ?? [],
    pagination: { page, pageSize, total: count ?? 0 },
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createDealSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const input = parsed.data;
  // Server ALWAYS computes integer paise amounts from authoritative inputs.
  let split;
  try {
    const totalPaise = rupeesToPaise(input.totalRupees);
    split = computeSplitFromPercent(totalPaise, input.advancePercent);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid financial terms." },
      { status: 400 }
    );
  }

  const { data: deal, error } = await auth.ctx.supabase
    .from("deals")
    .insert({
      freelancer_id: auth.ctx.userId,
      client_name: input.clientName,
      client_email: input.clientEmail.toLowerCase(),
      project_title: input.projectTitle,
      description: input.description ?? "",
      scope: input.scope,
      deliverables: input.deliverables,
      category: input.category,
      due_date: input.dueDate || null,
      currency: "INR",
      total_paise: split.totalPaise,
      advance_paise: split.advancePaise,
      balance_paise: split.balancePaise,
      revision_limit: input.revisionLimit,
      cancellation_terms: input.cancellationTerms ?? "",
      terms_text: input.termsText ?? "",
      status: "draft",
    })
    .select("*")
    .single();

  if (error || !deal) {
    return NextResponse.json({ error: "Failed to create deal draft." }, { status: 500 });
  }

  await auth.ctx.supabase.from("deal_activity").insert({
    deal_id: deal.id,
    actor_type: "freelancer",
    event_type: "deal.created",
    summary: `Draft deal "${deal.project_title}" created.`,
  });

  return NextResponse.json({ deal }, { status: 201 });
}

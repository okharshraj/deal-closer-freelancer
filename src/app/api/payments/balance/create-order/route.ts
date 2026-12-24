import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { createRazorpayOrder } from "@/lib/payments/razorpay";
import { checkRateLimit } from "@/lib/security/rate-limit";

const orderReqSchema = z.object({
  publicToken: z.string().min(32),
});

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = orderReqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid public deal token is required." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const rl = checkRateLimit(`order:balance:${parsed.data.publicToken}:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many order requests. Try again shortly." }, { status: 429 });
  }

  const admin = createSupabaseAdminClient();
  const { data: deal, error } = await admin
    .from("deals")
    .select("id, deal_ref, freelancer_id, status, balance_paise, currency")
    .eq("public_token", parsed.data.publicToken)
    .maybeSingle();

  if (error || !deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (deal.status !== "balance_due") {
    return NextResponse.json({ error: "Balance payment is available only after preview approval." }, { status: 409 });
  }

  if (deal.balance_paise <= 0) {
    return NextResponse.json({ error: "No remaining balance due on this deal." }, { status: 409 });
  }

  // Critical rule: final deliverable MUST already exist before requesting the balance.
  const { data: finalFile } = await admin
    .from("files")
    .select("id")
    .eq("deal_id", deal.id)
    .eq("kind", "final")
    .is("deleted_at", null)
    .limit(1)
    .maybeSingle();

  if (!finalFile) {
    return NextResponse.json(
      { error: "Final deliverable has not been uploaded yet. Balance payment is paused." },
      { status: 409 }
    );
  }

  // Idempotency: reuse open balance order if present.
  const { data: existingOrder } = await admin
    .from("payments")
    .select("order_id, amount_paise, currency, mode")
    .eq("deal_id", deal.id)
    .eq("type", "balance")
    .eq("status", "created")
    .order("recorded_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingOrder) {
    return NextResponse.json({
      orderId: existingOrder.order_id,
      amountPaise: existingOrder.amount_paise,
      currency: existingOrder.currency,
      mode: existingOrder.mode,
      checkoutKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "rzp_test_placeholder",
      reused: true,
    });
  }

  try {
    const order = await createRazorpayOrder({
      amountPaise: deal.balance_paise,
      currency: "INR",
      receiptRef: `${deal.deal_ref}-BAL`,
      notes: { deal_id: deal.id, payment_type: "balance" },
    });

    await admin.from("payments").insert({
      deal_id: deal.id,
      freelancer_id: deal.freelancer_id,
      type: "balance",
      mode: order.mode,
      order_id: order.orderId,
      amount_paise: order.amountPaise,
      currency: order.currency,
      status: "created",
    });

    await admin.from("deal_activity").insert({
      deal_id: deal.id,
      actor_type: "system",
      event_type: "payment.balance_order_created",
      summary: `Balance payment order created (${order.mode} mode).`,
      metadata: { order_id: order.orderId },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create balance order." },
      { status: 502 }
    );
  }
}

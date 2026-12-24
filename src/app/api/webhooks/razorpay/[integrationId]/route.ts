import { NextResponse, type NextRequest } from "next/server";
import { verifyRazorpayWebhookSignature } from "@/lib/security/crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { canActivateDeal, canCompleteDeal } from "@/lib/domain/state-machine";
import { issueCompletionReceipt } from "@/lib/domain/receipts";

/**
 * Razorpay Webhook Handler (HMAC-SHA256 Raw Body Verification + Deduplication + State Transitions)
 *
 * Security rules:
 * - Reads exact raw body text before any JSON parsing.
 * - Rejects invalid/missing signatures with 401.
 * - Deduplicates via unique webhook_events.event_id.
 * - Never treats "authorized" as "captured".
 * - Drives state transitions (`sent` -> `active`, `balance_due` -> `completed` + receipt).
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ integrationId: string }> }
) {
  const { integrationId } = await context.params;
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "Webhook secret is not configured on this server." },
      { status: 503 }
    );
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");
  const eventId = request.headers.get("x-razorpay-event-id");

  if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  if (!eventId) {
    return NextResponse.json({ error: "Missing x-razorpay-event-id header." }, { status: 400 });
  }

  let payload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          status?: string;
        };
      };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Malformed JSON payload." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { ok: true, mode: "verified_signature_only", event: payload.event ?? "unknown" },
      { status: 200 }
    );
  }

  const admin = createSupabaseAdminClient();

  // Idempotency gate: reject duplicate event deliveries cleanly with 200 OK.
  const { error: insertEventErr } = await admin.from("webhook_events").insert({
    event_id: eventId,
    integration_id: integrationId,
    event_type: payload.event ?? "unknown",
    processing_status: "received",
  });

  if (insertEventErr) {
    if (insertEventErr.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    }
    return NextResponse.json({ error: "Failed to record webhook event." }, { status: 500 });
  }

  const payment = payload.payload?.payment?.entity;

  // Strictly ignore non-captured events for unlocking transitions.
  if (payload.event !== "payment.captured" || !payment?.order_id || !payment.id) {
    await admin
      .from("webhook_events")
      .update({
        processing_status: "ignored",
        result: `Event '${payload.event ?? "unknown"}' does not represent a captured payment.`,
        processed_at: new Date().toISOString(),
      })
      .eq("event_id", eventId);

    return NextResponse.json({ ok: true, ignored: true }, { status: 200 });
  }

  if (payment.currency !== "INR" || !Number.isInteger(payment.amount) || (payment.amount ?? 0) <= 0) {
    await admin
      .from("webhook_events")
      .update({
        processing_status: "failed",
        result: "Currency or amount validation failed.",
        processed_at: new Date().toISOString(),
      })
      .eq("event_id", eventId);

    return NextResponse.json({ error: "Invalid currency or amount." }, { status: 400 });
  }

  const { data: orderRow, error: orderErr } = await admin
    .from("payments")
    .select("id, deal_id, freelancer_id, type, amount_paise, currency, mode")
    .eq("order_id", payment.order_id)
    .eq("status", "created")
    .maybeSingle();

  if (orderErr || !orderRow) {
    await admin
      .from("webhook_events")
      .update({
        processing_status: "failed",
        result: "Matching server-created order not found.",
        processed_at: new Date().toISOString(),
      })
      .eq("event_id", eventId);

    return NextResponse.json({ error: "Unknown order reference." }, { status: 404 });
  }

  if (orderRow.amount_paise !== payment.amount || orderRow.currency !== payment.currency) {
    await admin
      .from("webhook_events")
      .update({
        processing_status: "failed",
        result: `Amount mismatch: expected ${orderRow.amount_paise}, received ${payment.amount}.`,
        processed_at: new Date().toISOString(),
      })
      .eq("event_id", eventId);

    return NextResponse.json({ error: "Payment amount mismatch." }, { status: 400 });
  }

  // Append-only captured ledger entry.
  const { data: capturedPayment } = await admin
    .from("payments")
    .insert({
      deal_id: orderRow.deal_id,
      freelancer_id: orderRow.freelancer_id,
      type: orderRow.type,
      mode: orderRow.mode,
      order_id: payment.order_id,
      payment_id: payment.id,
      amount_paise: payment.amount,
      currency: "INR",
      status: "captured",
      provider_event_id: eventId,
    })
    .select("id")
    .single();

  // Execute server-authoritative deal state machine transition.
  const { data: deal } = await admin
    .from("deals")
    .select("id, status, accepted_terms_hash, revision_limit, revisions_used")
    .eq("id", orderRow.deal_id)
    .maybeSingle();

  let transitionSummary = `Captured ${orderRow.type} payment recorded.`;

  if (deal && orderRow.type === "advance") {
    const check = canActivateDeal({
      status: deal.status,
      acceptedTermsHash: deal.accepted_terms_hash,
      advanceCaptured: true,
      balanceCaptured: false,
      hasPreviewFile: false,
      hasFinalFile: false,
      revisionLimit: deal.revision_limit,
      revisionsUsed: deal.revisions_used,
    });
    if (check.allowed) {
      await admin.from("deals").update({ status: "active" }).eq("id", deal.id);
      await admin.from("deal_activity").insert({
        deal_id: deal.id,
        actor_type: "webhook",
        event_type: "payment.advance_captured",
        summary: "Advance payment verified as captured. Deal moved to In Progress.",
      });
      transitionSummary = "Advance captured -> deal activated.";
    }
  } else if (deal && orderRow.type === "balance") {
    const { data: finalFile } = await admin
      .from("files")
      .select("id")
      .eq("deal_id", deal.id)
      .eq("kind", "final")
      .is("deleted_at", null)
      .limit(1)
      .maybeSingle();

    const check = canCompleteDeal({
      status: deal.status,
      acceptedTermsHash: deal.accepted_terms_hash,
      advanceCaptured: true,
      balanceCaptured: true,
      hasPreviewFile: true,
      hasFinalFile: Boolean(finalFile),
      revisionLimit: deal.revision_limit,
      revisionsUsed: deal.revisions_used,
    });
    if (check.allowed) {
      await admin
        .from("deals")
        .update({ status: "completed", completed_at: new Date().toISOString() })
        .eq("id", deal.id);

      await issueCompletionReceipt(deal.id, capturedPayment?.id ?? null).catch(() => {
        // Logged separately; payment capture remains authoritative.
      });

      await admin.from("deal_activity").insert({
        deal_id: deal.id,
        actor_type: "webhook",
        event_type: "payment.balance_captured",
        summary: "Balance payment verified as captured. Deal completed, files unlocked, receipt issued.",
      });
      transitionSummary = "Balance captured -> deal completed + receipt issued.";
    }
  }

  await admin
    .from("webhook_events")
    .update({
      freelancer_id: orderRow.freelancer_id,
      processing_status: "processed",
      result: transitionSummary,
      processed_at: new Date().toISOString(),
    })
    .eq("event_id", eventId);

  return NextResponse.json({ ok: true, captured: true, transition: transitionSummary }, { status: 200 });
}

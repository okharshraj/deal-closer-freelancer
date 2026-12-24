import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { generateReceiptCode, signReceipt } from "@/lib/security/crypto";
import { maskClientName } from "@/lib/utils";

/**
 * Generates and stores an append-only, HMAC-SHA256 signed receipt when a deal
 * completes after verified balance capture. Safe to call repeatedly (idempotent per deal_id).
 */
export async function issueCompletionReceipt(dealId: string, balancePaymentRowId: string | null) {
  const secret = process.env.RECEIPT_HMAC_SECRET;
  if (!secret) {
    throw new Error("RECEIPT_HMAC_SECRET is not configured on the server.");
  }

  const admin = createSupabaseAdminClient();

  const { data: existing } = await admin
    .from("receipts")
    .select("*")
    .eq("deal_id", dealId)
    .maybeSingle();

  if (existing) {
    return existing;
  }

  const { data: deal, error } = await admin
    .from("deals")
    .select("id, deal_ref, project_title, client_name, freelancer_id, total_paise, advance_paise, balance_paise")
    .eq("id", dealId)
    .single();

  if (error || !deal) {
    throw new Error("Could not load deal for receipt generation.");
  }

  const { data: freelancer } = await admin
    .from("freelancers")
    .select("business_name")
    .eq("id", deal.freelancer_id)
    .maybeSingle();

  const { data: advPayment } = await admin
    .from("payments")
    .select("id")
    .eq("deal_id", dealId)
    .eq("type", "advance")
    .eq("status", "captured")
    .order("recorded_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const code = generateReceiptCode();
  const issuedAtIso = new Date().toISOString();
  const businessName = freelancer?.business_name ?? "Deal Closer Freelancer";
  const maskedName = maskClientName(deal.client_name);

  const hmac = signReceipt(
    {
      code,
      dealRef: deal.deal_ref,
      totalPaise: deal.total_paise,
      advancePaise: deal.advance_paise,
      balancePaise: deal.balance_paise,
      freelancerBusinessName: businessName,
      maskedClientName: maskedName,
      issuedAtIso,
    },
    secret
  );

  const { data: receipt, error: insertErr } = await admin
    .from("receipts")
    .insert({
      deal_id: deal.id,
      code,
      advance_payment_id: advPayment?.id ?? null,
      balance_payment_id: balancePaymentRowId,
      total_paise: deal.total_paise,
      advance_paise: deal.advance_paise,
      balance_paise: deal.balance_paise,
      freelancer_business_name: businessName,
      masked_client_name: maskedName,
      deal_ref: deal.deal_ref,
      project_title: deal.project_title,
      hmac,
      issued_at: issuedAtIso,
    })
    .select("*")
    .single();

  if (insertErr || !receipt) {
    throw new Error("Failed to store completion receipt.");
  }

  return receipt;
}

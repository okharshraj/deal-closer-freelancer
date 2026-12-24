import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { verifyReceiptSignature } from "@/lib/security/crypto";

/**
 * Public Receipt Verification Endpoint.
 * Exposes ONLY non-sensitive summary fields (never email, phone, or file paths).
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  if (!code || code.length < 16) {
    return NextResponse.json({ valid: false, error: "Invalid receipt code." }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { valid: false, error: "Database is not configured in this environment." },
      { status: 503 }
    );
  }

  const secret = process.env.RECEIPT_HMAC_SECRET;
  if (!secret) {
    return NextResponse.json({ valid: false, error: "Verification secret missing." }, { status: 503 });
  }

  const admin = createSupabaseAdminClient();
  const { data: receipt, error } = await admin
    .from("receipts")
    .select(
      "code, deal_ref, project_title, total_paise, advance_paise, balance_paise, freelancer_business_name, masked_client_name, issued_at, hmac"
    )
    .eq("code", code)
    .maybeSingle();

  if (error || !receipt) {
    return NextResponse.json({ valid: false, error: "Receipt not found." }, { status: 404 });
  }

  const signatureValid = verifyReceiptSignature(
    {
      code: receipt.code,
      dealRef: receipt.deal_ref,
      totalPaise: receipt.total_paise,
      advancePaise: receipt.advance_paise,
      balancePaise: receipt.balance_paise,
      freelancerBusinessName: receipt.freelancer_business_name,
      maskedClientName: receipt.masked_client_name,
      issuedAtIso: new Date(receipt.issued_at).toISOString(),
    },
    receipt.hmac,
    secret
  );

  return NextResponse.json({
    valid: signatureValid,
    status: signatureValid ? "verified" : "tampered",
    receipt: {
      code: receipt.code,
      dealRef: receipt.deal_ref,
      projectTitle: receipt.project_title,
      totalPaise: receipt.total_paise,
      advancePaise: receipt.advance_paise,
      balancePaise: receipt.balance_paise,
      freelancerBusinessName: receipt.freelancer_business_name,
      maskedClientName: receipt.masked_client_name,
      issuedAt: receipt.issued_at,
    },
  });
}

import "server-only";
import crypto from "crypto";

/**
 * Razorpay Integration Adapter.
 *
 * IMPORTANT:
 * Live multi-freelancer payments require official Razorpay Technology Partner + OAuth approval
 * so funds settle strictly as Client -> Razorpay -> Freelancer (zero escrow / fund pooling).
 * See PAYMENT_INTEGRATION.md before changing PAYMENT_MODE from "test".
 */

export interface CreateOrderInput {
  amountPaise: number;
  currency: "INR";
  receiptRef: string;
  notes: Record<string, string>;
}

export interface CreateOrderOutput {
  orderId: string;
  amountPaise: number;
  currency: "INR";
  mode: "test" | "live";
  checkoutKeyId: string;
}

export function getPaymentMode(): "test" | "live" {
  return process.env.PAYMENT_MODE === "live" ? "live" : "test";
}

export async function createRazorpayOrder(input: CreateOrderInput): Promise<CreateOrderOutput> {
  if (!Number.isInteger(input.amountPaise) || input.amountPaise <= 0) {
    throw new Error("Order amount must be a positive integer in paise.");
  }
  if (input.currency !== "INR") {
    throw new Error("Only INR currency is supported in the initial launch.");
  }

  const mode = getPaymentMode();
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "rzp_test_placeholder";
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (mode === "live") {
    // Hard safety block until official Technology Partner OAuth approval is configured.
    throw new Error(
      "Live payment mode is blocked pending Razorpay Technology Partner OAuth approval. See PAYMENT_INTEGRATION.md."
    );
  }

  // Test Mode: if real test credentials are provided, call Razorpay's official Test Orders API.
  if (keyId.startsWith("rzp_test_") && keySecret && !keyId.includes("placeholder")) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: input.amountPaise,
        currency: input.currency,
        receipt: input.receiptRef.slice(0, 40),
        notes: input.notes,
      }),
    });

    if (!res.ok) {
      throw new Error(`Razorpay Test API order creation failed with status ${res.status}.`);
    }

    const data = (await res.json()) as { id: string; amount: number; currency: "INR" };
    return {
      orderId: data.id,
      amountPaise: data.amount,
      currency: data.currency,
      mode: "test",
      checkoutKeyId: keyId,
    };
  }

  // Deterministic local Test Mode stub when keys are not yet configured.
  const stubOrderId = `order_test_${crypto.randomBytes(7).toString("hex")}`;
  return {
    orderId: stubOrderId,
    amountPaise: input.amountPaise,
    currency: "INR",
    mode: "test",
    checkoutKeyId: keyId,
  };
}

import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client for strictly server-authorized operations:
 * - Webhook processing
 * - Public client deal projections (token-scoped, minimum fields)
 * - OTP challenge storage & verification
 * - Short-lived signed file URLs
 *
 * NEVER import this module into any Client Component.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase server-side environment variables are not configured.");
  }
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

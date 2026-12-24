import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { canUnlockFinalFile } from "@/lib/domain/state-machine";
import { SIGNED_DOWNLOAD_TTL_SECONDS } from "@/lib/storage/files";

const downloadSchema = z.object({
  kind: z.enum(["preview", "final"]),
  publicToken: z.string().min(32).optional(),
});

/**
 * Generates a short-lived (5-minute) signed URL from private Supabase Storage.
 * Final files are STRICTLY locked unless:
 * - Caller is the authenticated owner freelancer, OR
 * - Caller provides the matching publicToken AND deal.status === 'completed' AND verified balance payment is captured.
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = downloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Specify file kind ('preview' or 'final')." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: deal } = await admin
    .from("deals")
    .select("id, freelancer_id, public_token, status")
    .eq("id", id)
    .maybeSingle();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  // Check if caller is the owning freelancer.
  let isOwner = false;
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isOwner = Boolean(user && user.id === deal.freelancer_id);
  } catch {
    isOwner = false;
  }

  const hasValidPublicToken = Boolean(parsed.data.publicToken && deal.public_token === parsed.data.publicToken);

  if (!isOwner && !hasValidPublicToken) {
    return NextResponse.json({ error: "Not authorized to access this file." }, { status: 403 });
  }

  const { data: fileRow } = await admin
    .from("files")
    .select("id, storage_bucket, storage_path, file_name")
    .eq("deal_id", deal.id)
    .eq("kind", parsed.data.kind)
    .is("deleted_at", null)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!fileRow) {
    return NextResponse.json({ error: `No ${parsed.data.kind} file uploaded yet.` }, { status: 404 });
  }

  // Enforce strict payment gate for final deliverables accessed by clients.
  if (parsed.data.kind === "final" && !isOwner) {
    const { data: balanceCaptured } = await admin
      .from("payments")
      .select("id")
      .eq("deal_id", deal.id)
      .eq("type", "balance")
      .eq("status", "captured")
      .limit(1)
      .maybeSingle();

    const allowed = canUnlockFinalFile({
      status: deal.status,
      balanceCaptured: Boolean(balanceCaptured),
      hasFinalFile: true,
    });

    if (!allowed) {
      return NextResponse.json(
        { error: "Final deliverable is locked until the remaining balance payment is verified as captured." },
        { status: 403 }
      );
    }
  }

  const { data: signed, error: signErr } = await admin.storage
    .from(fileRow.storage_bucket)
    .createSignedUrl(fileRow.storage_path, SIGNED_DOWNLOAD_TTL_SECONDS, {
      download: parsed.data.kind === "final" ? fileRow.file_name : undefined,
    });

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json({ error: "Could not generate download link." }, { status: 500 });
  }

  return NextResponse.json({
    signedUrl: signed.signedUrl,
    fileName: fileRow.file_name,
    expiresInSeconds: SIGNED_DOWNLOAD_TTL_SECONDS,
  });
}

import { NextResponse, type NextRequest } from "next/server";
import { requireFreelancer } from "@/lib/security/server-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { buildSafeStoragePath, validateUploadMetadata } from "@/lib/storage/files";
import { canSubmitForReview } from "@/lib/domain/state-machine";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireFreelancer();
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const admin = createSupabaseAdminClient();

  const { data: deal } = await admin
    .from("deals")
    .select("id, freelancer_id, status, accepted_terms_hash, revision_limit, revisions_used")
    .eq("id", id)
    .eq("freelancer_id", auth.ctx.userId)
    .maybeSingle();

  if (!deal) {
    return NextResponse.json({ error: "Deal not found." }, { status: 404 });
  }

  if (deal.status !== "active" && deal.status !== "review") {
    return NextResponse.json({ error: "Files can only be uploaded when a deal is active or in review." }, { status: 409 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Attach a file under the 'file' field." }, { status: 400 });
  }

  const check = validateUploadMetadata("preview", file.type, file.size);
  if (!check.valid) {
    return NextResponse.json({ error: check.reason }, { status: 400 });
  }

  const storagePath = buildSafeStoragePath(auth.ctx.userId, deal.id, "preview", file.name);
  const bytes = new Uint8Array(await file.arrayBuffer());

  const { error: uploadErr } = await admin.storage
    .from("deal-previews")
    .upload(storagePath, bytes, { contentType: file.type, upsert: false });

  if (uploadErr) {
    return NextResponse.json({ error: "Storage upload failed." }, { status: 500 });
  }

  const { count: existingCount } = await admin
    .from("files")
    .select("id", { count: "exact", head: true })
    .eq("deal_id", deal.id)
    .eq("kind", "preview");

  const version = (existingCount ?? 0) + 1;

  const { data: fileMeta, error: metaErr } = await admin
    .from("files")
    .insert({
      deal_id: deal.id,
      kind: "preview",
      storage_bucket: "deal-previews",
      storage_path: storagePath,
      file_name: file.name.slice(0, 180),
      mime_type: file.type,
      size_bytes: file.size,
      version,
    })
    .select("id, kind, file_name, mime_type, size_bytes, version, uploaded_at")
    .single();

  if (metaErr || !fileMeta) {
    return NextResponse.json({ error: "Failed to save file metadata." }, { status: 500 });
  }

  // Transition active -> review ONLY if both preview and final exist.
  const { data: finalFile } = await admin
    .from("files")
    .select("id")
    .eq("deal_id", deal.id)
    .eq("kind", "final")
    .is("deleted_at", null)
    .limit(1)
    .maybeSingle();

  let transitionedToReview = false;
  if (
    deal.status === "active" &&
    canSubmitForReview({
      status: deal.status,
      acceptedTermsHash: deal.accepted_terms_hash,
      advanceCaptured: true,
      balanceCaptured: false,
      hasPreviewFile: true,
      hasFinalFile: Boolean(finalFile),
      revisionLimit: deal.revision_limit,
      revisionsUsed: deal.revisions_used,
    }).allowed
  ) {
    await admin.from("deals").update({ status: "review" }).eq("id", deal.id);
    transitionedToReview = true;
  }

  await admin.from("deal_activity").insert({
    deal_id: deal.id,
    actor_type: "freelancer",
    event_type: "file.preview_uploaded",
    summary: transitionedToReview
      ? `Watermarked preview (v${version}) uploaded. Both files ready — deal moved to Review.`
      : `Watermarked preview (v${version}) uploaded.`,
  });

  return NextResponse.json({ file: fileMeta, transitionedToReview }, { status: 201 });
}

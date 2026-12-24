import Link from "next/link";
import { ArrowLeft, AlertTriangle, ExternalLink, FileLock2, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge, DealStatusBadge } from "@/components/ui/badge";
import { Money } from "@/components/ui/money";
import { createSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { buildWhatsAppShareUrl } from "@/lib/utils";
import { formatPaise } from "@/lib/domain/money";
import type { DealStatus } from "@/lib/domain/state-machine";

export default async function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Link href="/app/deals" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to deals
        </Link>
        <Card className="border-warning/30 bg-warning-muted/40">
          <CardContent className="flex items-start gap-2.5 p-5 text-xs text-warning">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Supabase is not configured</p>
              <p className="mt-1">Connect your Supabase project in <code className="font-mono">.env.local</code> to load real deal details, payments, files, and activity timelines.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="space-y-4 max-w-md">
        <p className="text-sm text-muted-foreground">Please log in to view this deal.</p>
        <Link href="/login"><Button>Log in</Button></Link>
      </div>
    );
  }

  const { data: deal } = await supabase
    .from("deals")
    .select("*")
    .eq("id", id)
    .eq("freelancer_id", user.id)
    .maybeSingle();

  if (!deal) {
    return (
      <div className="space-y-4 max-w-md">
        <h1 className="text-xl font-semibold">Deal not found</h1>
        <p className="text-xs text-muted-foreground">This deal does not exist or belongs to another account.</p>
        <Link href="/app/deals"><Button variant="outline">Back to deals</Button></Link>
      </div>
    );
  }

  const { data: activity } = await supabase
    .from("deal_activity")
    .select("id, actor_type, event_type, summary, created_at")
    .eq("deal_id", deal.id)
    .order("created_at", { ascending: false });

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const shareUrl = deal.public_token ? `${baseUrl}/d/${deal.public_token}` : null;
  const whatsappUrl = shareUrl
    ? buildWhatsAppShareUrl(deal.project_title, shareUrl, formatPaise(deal.advance_paise))
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link href="/app/deals" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to deals
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight">{deal.project_title}</h1>
            <DealStatusBadge status={deal.status as DealStatus} />
          </div>
          <p className="text-xs font-mono text-muted-foreground">
            {deal.deal_ref} · Client: {deal.client_name} ({deal.client_email})
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {shareUrl ? (
            <Link href={`/d/${deal.public_token}`} target="_blank">
              <Button variant="outline" size="sm">
                View client page <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
          ) : null}
          {whatsappUrl ? (
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              <Button size="sm">Share on WhatsApp</Button>
            </a>
          ) : null}
        </div>
      </div>

      {/* Financial summary */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardHeader className="pb-1"><p className="text-xs text-muted-foreground">Total value</p></CardHeader>
          <CardContent><p className="text-xl font-semibold"><Money paise={deal.total_paise} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><p className="text-xs text-muted-foreground">Advance</p></CardHeader>
          <CardContent><p className="text-xl font-semibold"><Money paise={deal.advance_paise} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><p className="text-xs text-muted-foreground">Balance</p></CardHeader>
          <CardContent><p className="text-xl font-semibold"><Money paise={deal.balance_paise} /></p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1"><p className="text-xs text-muted-foreground">Revisions</p></CardHeader>
          <CardContent>
            <p className="text-xl font-semibold tabular-nums">
              {deal.revisions_used} / {deal.revision_limit}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm">Scope & deliverables</CardTitle>
              {deal.accepted_terms_hash ? (
                <Badge tone="success" dot>Terms locked</Badge>
              ) : (
                <Badge tone="neutral">Draft terms</Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-1">Scope</p>
                <p className="whitespace-pre-wrap text-foreground leading-6">{deal.scope}</p>
              </div>
              <div className="border-t border-border pt-3">
                <p className="text-xs font-medium text-muted-foreground mb-1">Deliverables</p>
                <p className="whitespace-pre-wrap text-foreground leading-6">{deal.deliverables}</p>
              </div>
              {deal.cancellation_terms ? (
                <div className="border-t border-border pt-3">
                  <p className="text-xs font-medium text-muted-foreground mb-1">Cancellation terms</p>
                  <p className="whitespace-pre-wrap text-xs text-muted-foreground leading-5">{deal.cancellation_terms}</p>
                </div>
              ) : null}
              {deal.accepted_terms_hash ? (
                <div className="flex items-center gap-2 rounded-md border border-border bg-surface-muted/50 px-3 py-2 text-[11px] font-mono text-muted-foreground">
                  <Lock className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Terms SHA-256: {deal.accepted_terms_hash}</span>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-sm">Deliverable files</CardTitle></CardHeader>
            <CardContent className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileLock2 className="h-4 w-4 shrink-0" />
              <span>Private preview & final file upload APIs arrive in Phase 4.</span>
            </CardContent>
          </Card>
        </div>

        <Card className="h-fit">
          <CardHeader><CardTitle className="text-sm">Activity timeline</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {(activity ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No recorded events yet.</p>
            ) : (
              (activity ?? []).map((evt) => (
                <div key={evt.id} className="border-l-2 border-border pl-3 space-y-0.5">
                  <p className="text-xs font-medium text-foreground">{evt.summary}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {evt.actor_type} · {new Date(evt.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

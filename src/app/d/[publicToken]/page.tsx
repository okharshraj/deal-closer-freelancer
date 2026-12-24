import { ShieldCheck, Lock } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default async function ClientDealPage({
  params,
}: {
  params: Promise<{ publicToken: string }>;
}) {
  const { publicToken } = await params;
  const configured = isSupabaseConfigured();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <Logo href="/" />
          <div className="flex items-center gap-2">
            <Badge tone="neutral">No account needed</Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-8 space-y-5">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg">Project Deal</CardTitle>
              <Badge tone="accent" dot>Private Link</Badge>
            </div>
            <p className="text-xs text-muted-foreground font-mono truncate">Token: {publicToken.slice(0, 12)}…</p>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            {!configured ? (
              <div className="rounded-md border border-warning/30 bg-warning-muted/40 p-3.5 text-xs text-warning space-y-1">
                <p className="font-semibold">Database not connected yet</p>
                <p>
                  Connect Supabase in <code className="font-mono">.env.local</code> to load published deals via this
                  token. No fake deal data is ever shown to clients.
                </p>
              </div>
            ) : (
              <p className="text-xs">
                When a deal is published with this token, you will review scope, verify your email via 6-digit OTP,
                accept terms, pay the advance, review watermarked previews, and download final files after verified
                balance capture.
              </p>
            )}

            <div className="flex items-center gap-2 rounded-md border border-border bg-surface-muted/50 px-3 py-2.5 text-xs">
              <Lock className="h-4 w-4 text-accent shrink-0" />
              <span>Final deliverables remain locked until the balance payment is verified by the server.</span>
            </div>
          </CardContent>
        </Card>

        <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5" />
          Protected by Deal Closer · Non-escrow direct-to-freelancer workflow
        </p>
      </main>
    </div>
  );
}

import { ShieldAlert, CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default async function VerifyReceiptPage({
  params,
}: {
  params: Promise<{ receiptCode: string }>;
}) {
  const { receiptCode } = await params;
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Receipt Verification</CardTitle>
              <Badge tone={configured ? "accent" : "warning"}>
                {configured ? "Database lookup" : "Unconfigured"}
              </Badge>
            </div>
            <p className="text-xs font-mono text-muted-foreground break-all">{receiptCode}</p>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            {!configured ? (
              <div className="flex items-start gap-2.5 rounded-md border border-warning/30 bg-warning-muted/40 p-3.5 text-xs text-warning">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  Supabase is not configured in this environment. Public receipt verification requires querying the
                  authoritative <code className="font-mono">receipts</code> table and verifying its HMAC-SHA256
                  signature via <code className="font-mono">/api/receipts/{receiptCode}/verify</code>.
                </p>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 text-xs">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success mt-0.5" />
                <p>
                  Query <code className="font-mono">/api/receipts/{receiptCode}/verify</code> to confirm validity,
                  amount, date, deal reference, and masked client name. Client emails and private files are never
                  exposed.
                </p>
              </div>
            )}
            <p className="text-[11px] text-muted-foreground">
              Note: A Deal Closer receipt is a workflow completion record and not a government-issued GST/tax invoice.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}

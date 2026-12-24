import Link from "next/link";
import { ArrowLeft, IndianRupee, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ClientPaymentPage({
  params,
}: {
  params: Promise<{ publicToken: string }>;
}) {
  const { publicToken } = await params;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4">
          <Logo href="/" />
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8 space-y-5">
        <Link href={`/d/${publicToken}`} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to deal
        </Link>
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Milestone Payment</CardTitle>
              <Badge tone="warning" dot>Test Mode</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface-muted/40 p-4 text-xs">
              <IndianRupee className="h-4 w-4 shrink-0 mt-0.5 text-foreground" />
              <span>
                Payments are created server-side via <code className="font-mono">/api/payments/advance/create-order</code>{" "}
                and <code className="font-mono">/api/payments/balance/create-order</code>. Status updates only after
                authoritative webhook verification.
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              Never unlocked from a browser redirect callback alone.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

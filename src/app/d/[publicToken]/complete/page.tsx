import Link from "next/link";
import { ArrowLeft, Download, Receipt } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ClientCompletePage({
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
              <CardTitle className="text-lg">Final Delivery & Receipt</CardTitle>
              <Badge tone="success" dot>Completion Gate</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface-muted/40 p-4">
              <Download className="h-4 w-4 shrink-0 mt-0.5 text-foreground" />
              <span>
                Final deliverables unlock exclusively through <code className="font-mono">POST /api/deals/[id]/files/download</code>{" "}
                with a 5-minute signed URL after the server verifies balance payment capture.
              </span>
            </div>
            <div className="flex items-start gap-2.5 rounded-md border border-border bg-surface-muted/40 p-4">
              <Receipt className="h-4 w-4 shrink-0 mt-0.5 text-foreground" />
              <span>
                A tamper-evident HMAC receipt is generated automatically and verifiable publicly at{" "}
                <code className="font-mono">/verify/[receiptCode]</code> without exposing your email or files.
              </span>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

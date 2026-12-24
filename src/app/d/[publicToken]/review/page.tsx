import Link from "next/link";
import { ArrowLeft, Eye, CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function ClientReviewPage({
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
              <CardTitle className="text-lg">Preview & Revisions</CardTitle>
              <Badge tone="warning" dot>Review Step</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2.5 rounded-md border border-border bg-surface-muted/40 p-4 text-xs">
              <Eye className="h-4 w-4 shrink-0 text-foreground" />
              <span>
                Watermarked previews load here via short-lived signed URLs once uploaded by the freelancer. Request
                revisions within your agreed limit or approve to unlock balance payment.
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={`/d/${publicToken}/payment`}>
                <Button size="sm">
                  <CheckCircle2 className="h-4 w-4" /> Continue to balance payment
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

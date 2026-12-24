import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 space-y-6">
        <div className="space-y-2">
          <Badge tone="warning">Draft — Requires qualified legal review before live launch</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">Terms of Service</h1>
        </div>
        <div className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>
            Deal Closer provides workflow software for independent freelancers and their clients. Deal Closer is not an
            escrow service, bank, or legal advisor, and does not hold or forward client funds.
          </p>
          <p>
            Email OTP verification records email control and acceptance activity; it is not represented as a government
            e-Sign or guaranteed identity verification. Receipts issued on Deal Closer are workflow confirmations and
            not GST/tax invoices.
          </p>
          <p>
            This draft requires qualified Indian legal review before live commercial launch.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Badge } from "@/components/ui/badge";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 sm:px-6 space-y-6">
        <div className="space-y-2">
          <Badge tone="warning">Draft — Requires qualified legal review before live launch</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
        </div>
        <div className="space-y-4 text-sm leading-6 text-muted-foreground">
          <p>
            Deal Closer collects account information (name, business name, email), deal scope details, client email
            addresses for OTP acceptance, payment reference metadata, and technical consent records (timestamp, IP
            address, user agent, terms hash).
          </p>
          <p>
            Completed-deal deliverable files follow a configurable 30-day retention policy with prior notice before
            deletion. Financial ledger and consent records are retained as required for accounting and audit purposes.
          </p>
          <p>
            This draft must be reviewed against India&apos;s Digital Personal Data Protection (DPDP) Act and applicable
            rules by qualified legal counsel before processing real-money transactions.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

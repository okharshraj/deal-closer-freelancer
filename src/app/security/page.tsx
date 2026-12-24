import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const controls = [
  { title: "Non-escrow architecture", desc: "Deal Closer never holds or forwards client funds. Live payments require official Razorpay Technology Partner OAuth approval." },
  { title: "Server-verified webhooks", desc: "All payment captures verify raw-body HMAC-SHA256 signatures and deduplicate event IDs before any state change." },
  { title: "Row-Level Security (RLS)", desc: "Every PostgreSQL table enforces strict owner-only isolation at the database layer in addition to server route checks." },
  { title: "Private storage & signed URLs", desc: "Deliverables are stored in private buckets and unlocked via 5-minute signed URLs only after verified balance capture." },
  { title: "Immutable accepted terms", desc: "PostgreSQL triggers block edits to price, scope, deliverables, or revision limits once accepted via email OTP." },
  { title: "Tamper-evident receipts", desc: "Receipt fields are signed with HMAC-SHA256; public verification exposes only non-sensitive summary details." },
];

export default function SecurityPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Security & trust</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Designed as a fintech-adjacent workflow where payment verification, authorization, and private file gating
            are enforced strictly on the server.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {controls.map((c) => (
            <Card key={c.title}>
              <CardHeader><CardTitle className="text-sm">{c.title}</CardTitle></CardHeader>
              <CardContent><p className="text-xs leading-5 text-muted-foreground">{c.desc}</p></CardContent>
            </Card>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Lock, FileCheck2, Eye, RefreshCw, IndianRupee } from "lucide-react";

const items = [
  { icon: FileCheck2, title: "Clear project agreements", desc: "Define scope, deliverables, due dates, revisions, and cancellation rules in one structured view." },
  { icon: IndianRupee, title: "Verified advance payments", desc: "Server-side Razorpay orders with raw-body HMAC-SHA256 webhook verification. Zero screenshot chasing." },
  { icon: Eye, title: "Watermarked previews", desc: "Upload a separate watermarked preview copy for review before exposing your clean final deliverable." },
  { icon: RefreshCw, title: "Revision tracking", desc: "Every revision request increments the agreed counter and clearly blocks out-of-scope creep." },
  { icon: Lock, title: "Protected final delivery", desc: "Final files live in private object storage and unlock via 5-minute signed URLs only after balance capture." },
  { icon: ShieldCheck, title: "Verifiable receipts", desc: "Tamper-evident HMAC receipts confirm completion publicly without exposing client emails or files." },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-16 sm:px-6 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Features built for calm client work</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Every feature serves one goal: agreeing on scope, securing payment milestones, and delivering files safely.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <CardHeader>
                  <Icon className="h-5 w-5 text-accent mb-1" aria-hidden="true" />
                  <CardTitle className="text-sm">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs leading-5 text-muted-foreground">{item.desc}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

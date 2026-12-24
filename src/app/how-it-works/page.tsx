import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const steps = [
  { step: "1", title: "Create a deal", body: "Enter client name, email, scope, deliverables, total INR amount, advance percentage, and revision limit." },
  { step: "2", title: "Share the deal link", body: "Copy the private unguessable URL or send it directly via WhatsApp (wa.me). No client signup required." },
  { step: "3", title: "Client accepts via Email OTP", body: "A 6-digit hashed OTP verifies email control. The exact accepted terms snapshot and SHA-256 hash are locked." },
  { step: "4", title: "Advance payment verified", body: "Client pays the advance via Razorpay Checkout. Only a verified server webhook moves the deal to In Progress." },
  { step: "5", title: "Upload preview & final file", body: "Both a watermarked preview and the clean final deliverable must exist in private storage before Review starts." },
  { step: "6", title: "Review, revise, or approve", body: "Client leaves feedback (bounded by the agreed revision limit) or approves the preview to move to Balance Due." },
  { step: "7", title: "Balance payment & unlock", body: "After verified balance capture, final files unlock via 5-minute signed URLs and a verifiable receipt is issued." },
];

export default function HowItWorksPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6 space-y-10">
        <div className="space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">How Deal Closer works</h1>
          <p className="text-sm text-muted-foreground">
            One structured workflow from first agreement to final file download.
          </p>
        </div>
        <div className="space-y-3">
          {steps.map((s) => (
            <Card key={s.step}>
              <CardHeader className="flex-row items-center gap-3 space-y-0 pb-2">
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
                  {s.step}
                </span>
                <CardTitle className="text-sm">{s.title}</CardTitle>
              </CardHeader>
              <CardContent className="pl-14">
                <p className="text-xs leading-5 text-muted-foreground">{s.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <Link href="/signup">
          <Button>Create your first deal</Button>
        </Link>
      </main>
      <SiteFooter />
    </div>
  );
}

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-16 sm:px-6 space-y-10">
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Transparent pricing</h1>
          <p className="text-sm text-muted-foreground">
            Plan limits are enforced server-side. Recurring billing is disabled until live payment approval.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Free</h2>
              <Badge tone="neutral">Active</Badge>
            </div>
            <p className="text-3xl font-semibold tabular-nums">₹0 <span className="text-sm font-normal text-muted-foreground">/ month</span></p>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Up to 2 completed deals per month</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Core deal workflow & OTP acceptance</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Shareable client links & basic receipts</li>
            </ul>
            <Link href="/signup" className="block"><Button variant="outline" className="w-full">Start free</Button></Link>
          </Card>

          <Card className="p-6 space-y-5 border-accent/40">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pro</h2>
              <Badge tone="accent">Planned</Badge>
            </div>
            <p className="text-3xl font-semibold tabular-nums">₹299 <span className="text-sm font-normal text-muted-foreground">/ month</span></p>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Higher / unlimited deal allowance (fair use)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Enhanced history & reporting</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Priority support when available</li>
            </ul>
            <Link href="/signup" className="block"><Button className="w-full">Start on Free plan</Button></Link>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

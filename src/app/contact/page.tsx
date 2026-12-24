import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function ContactPage() {
  const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@dealcloser.example";
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-16 sm:px-6 space-y-6">
        <h1 className="text-3xl font-semibold tracking-tight">Contact & support</h1>
        <Card>
          <CardHeader><CardTitle className="text-base">Report a transaction or account issue</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              For support, data deletion requests, or transaction inquiries, contact us at{" "}
              <a className="font-medium text-accent hover:underline" href={`mailto:${supportEmail}`}>
                {supportEmail}
              </a>.
            </p>
            <p className="text-xs">
              Note: Deal Closer does not hold client funds or reverse bank transfers directly. Payment refunds must be
              initiated through the relevant Razorpay merchant account per the accepted deal terms.
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}

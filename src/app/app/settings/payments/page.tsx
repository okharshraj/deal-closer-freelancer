import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert } from "lucide-react";

export default function PaymentSettingsPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payment Setup — Razorpay</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Direct-to-freelancer payment integration status and compliance disclosures.
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Integration status</CardTitle>
          <Badge tone="warning" dot>Test Mode Only</Badge>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <div className="flex items-start gap-2.5 rounded-md border border-warning/30 bg-warning-muted/40 p-3.5 text-xs text-warning">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Live payment mode is intentionally disabled</p>
              <p>
                Deal Closer is <strong>not</strong> an escrow service and never holds client funds. Enabling live
                multi-freelancer payments requires registering as a <strong>Razorpay Technology Partner</strong> and
                completing official OAuth authorization approval.
              </p>
            </div>
          </div>

          <div className="space-y-2 text-xs leading-5">
            <p className="font-medium text-foreground">Before connecting live accounts:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Confirm Razorpay Technology Partner registration and SaaS business-category approval.</li>
              <li>Configure Partner OAuth <code className="font-mono">client_id</code> and <code className="font-mono">client_secret</code> in server-only environment variables.</li>
              <li>Verify raw-body HMAC-SHA256 webhook signature handling against Razorpay Test Mode events.</li>
              <li>Never ask freelancers to paste arbitrary live API secrets into plaintext fields.</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

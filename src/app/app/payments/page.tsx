import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee } from "lucide-react";

export default function PaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Payments</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Verified advance, balance, and refund ledger entries recorded from server webhooks.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <IndianRupee className="h-8 w-8 text-muted-foreground mb-3" />
          <p className="text-sm font-medium">No verified payments yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Only server-verified Razorpay captures appear in this ledger.</p>
        </CardContent>
      </Card>
    </div>
  );
}

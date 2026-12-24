import { Card, CardContent } from "@/components/ui/card";
import { Receipt } from "lucide-react";

export default function ReceiptsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Receipts</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Tamper-evident completion receipts issued after verified balance capture.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Receipt className="h-8 w-8 text-muted-foreground mb-3" />
          <p className="text-sm font-medium">No receipts issued yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Receipts are generated automatically when a deal reaches Completed.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

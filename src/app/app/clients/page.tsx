import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function ClientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Clients aggregated from your deals. Emails are visible only to you.
        </p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Users className="h-8 w-8 text-muted-foreground mb-3" />
          <p className="text-sm font-medium">No clients yet</p>
          <p className="mt-1 text-xs text-muted-foreground">Clients appear automatically as you create deals.</p>
        </CardContent>
      </Card>
    </div>
  );
}

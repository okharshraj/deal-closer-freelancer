import Link from "next/link";
import { Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function DealsListPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Deals</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            All draft, active, review, and completed deals owned by your account.
          </p>
        </div>
        <Link href="/app/deals/new">
          <Button>
            <Plus className="h-4 w-4" />
            New deal
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <FileText className="h-8 w-8 text-muted-foreground mb-3" />
          <p className="text-sm font-medium text-foreground">No deals created yet</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm">
            Once connected to Supabase, deals created here will persist with server-side validation and Row-Level
            Security.
          </p>
          <Link href="/app/deals/new" className="mt-4">
            <Button size="sm">Create deal</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

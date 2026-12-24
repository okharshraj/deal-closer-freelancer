import Link from "next/link";
import { Plus, AlertTriangle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Money } from "@/components/ui/money";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default function DashboardOverviewPage() {
  const configured = isSupabaseConfigured();

  const metrics = [
    { label: "Total deals", value: "0", isMoney: false },
    { label: "Active deals", value: "0", isMoney: false },
    { label: "Completed deals", value: "0", isMoney: false },
    { label: "Verified payments", value: 0, isMoney: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Overview</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Track deals, verified advances, pending balances, and final deliveries.
          </p>
        </div>
        <Link href="/app/deals/new">
          <Button>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create deal
          </Button>
        </Link>
      </div>

      {!configured ? (
        <Card className="border-warning/30 bg-warning-muted/40">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-xs text-warning">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Supabase environment not connected yet</p>
                <p className="opacity-90 mt-0.5">
                  Copy <code className="font-mono">.env.example</code> to <code className="font-mono">.env.local</code>{" "}
                  and apply migrations in <code className="font-mono">supabase/migrations/</code> to load real records.
                  No fake financial data is displayed here.
                </p>
              </div>
            </div>
            <Link href="/app/settings/payments">
              <Button variant="outline" size="sm">Payment setup</Button>
            </Link>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <Card key={m.label}>
            <CardHeader className="pb-1">
              <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tabular-nums text-foreground">
                {m.isMoney && typeof m.value === "number" ? <Money paise={m.value} /> : m.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-sm">Recent deals</CardTitle>
          <Link href="/app/deals" className="text-xs font-medium text-accent hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-muted text-muted-foreground mb-3">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="text-sm font-medium text-foreground">No deals yet</p>
          <p className="mt-1 text-xs text-muted-foreground max-w-sm">
            Create your first deal to generate a shareable link with scope agreement, advance payment, preview review,
            and protected final file delivery.
          </p>
          <Link href="/app/deals/new" className="mt-4">
            <Button size="sm">Create your first deal</Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

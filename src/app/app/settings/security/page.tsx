import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield } from "lucide-react";

export default function SecuritySettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Security settings</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Password, session hygiene, and account deletion requests.</p>
      </div>
      <Card>
        <CardHeader className="flex-row items-center gap-2 space-y-0">
          <Shield className="h-4 w-4" />
          <CardTitle className="text-base">Account security</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs leading-5 text-muted-foreground">
          <p>Password resets are handled securely through Supabase Auth (<code className="font-mono">/forgot-password</code>). Plaintext passwords are never stored.</p>
          <p>To request account deletion, email support. Completed-deal files follow a configurable 30-day retention policy with prior notice; financial ledger rows are retained as required by applicable accounting rules.</p>
        </CardContent>
      </Card>
    </div>
  );
}

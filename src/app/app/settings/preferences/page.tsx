import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function PreferencesSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Preferences</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Appearance, currency defaults, and timezone.</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Workspace defaults</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="font-medium text-foreground">Theme</p>
              <p className="text-xs text-muted-foreground">Persists locally and respects system preference on first visit.</p>
            </div>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <p className="font-medium text-foreground">Currency</p>
              <p className="text-xs text-muted-foreground">Initial MVP launch supports India (INR).</p>
            </div>
            <span className="text-xs font-mono font-medium">INR (₹)</span>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Timezone</p>
              <p className="text-xs text-muted-foreground">Used for receipts and deal activity timestamps.</p>
            </div>
            <span className="text-xs font-mono font-medium">Asia/Kolkata</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

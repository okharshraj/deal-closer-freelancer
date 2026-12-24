import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">Log in to Deal Closer</CardTitle>
            <p className="text-xs text-muted-foreground">
              Access your freelancer dashboard, active deals, and receipts.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {!configured ? (
              <div className="rounded-md border border-warning/30 bg-warning-muted p-3 text-xs text-warning space-y-1">
                <div className="flex items-center gap-2 font-medium">
                  <Badge tone="warning">Setup required</Badge>
                </div>
                <p>
                  Connect your Supabase project in <code className="font-mono">.env.local</code> to enable live
                  authentication. You can still preview the dashboard shell below.
                </p>
              </div>
            ) : null}

            <form action="/app" className="space-y-3">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="you@studio.com" required />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <Label htmlFor="password" className="mb-0">Password</Label>
                  <Link href="/forgot-password" className="text-xs text-accent hover:underline">
                    Forgot?
                  </Link>
                </div>
                <Input id="password" name="password" type="password" placeholder="••••••••" required />
              </div>
              <Button type="submit" className="w-full" disabled={!configured}>
                Log in
              </Button>
            </form>

            {!configured ? (
              <Link href="/app" className="block">
                <Button variant="outline" className="w-full">
                  Preview dashboard shell
                </Button>
              </Link>
            ) : null}

            <p className="text-center text-xs text-muted-foreground">
              New to Deal Closer?{" "}
              <Link href="/signup" className="font-medium text-accent hover:underline">
                Create an account
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}

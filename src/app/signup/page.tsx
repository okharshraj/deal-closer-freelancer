import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">Create your freelancer account</CardTitle>
            <p className="text-xs text-muted-foreground">
              Clients never need an account to accept deals or pay milestones.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {!configured ? (
              <div className="rounded-md border border-warning/30 bg-warning-muted p-3 text-xs text-warning space-y-1">
                <Badge tone="warning">Supabase not configured</Badge>
                <p>Add your Supabase keys to <code className="font-mono">.env.local</code> to activate live signups.</p>
              </div>
            ) : null}

            <form className="space-y-3">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" name="name" placeholder="Aarav Mehta" required />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="you@studio.com" required />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" minLength={8} placeholder="Min. 8 characters" required />
              </div>
              <Button type="submit" className="w-full" disabled={!configured}>
                Create account
              </Button>
            </form>

            <p className="text-center text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-accent hover:underline">
                Log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}

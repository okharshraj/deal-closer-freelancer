import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">Reset password</CardTitle>
            <p className="text-xs text-muted-foreground">
              We&apos;ll send a secure reset link via Supabase Auth when configured.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <form className="space-y-3">
              <div>
                <Label htmlFor="email">Account email</Label>
                <Input id="email" name="email" type="email" placeholder="you@studio.com" required />
              </div>
              <Button type="submit" className="w-full">
                Send reset link
              </Button>
            </form>
            <p className="text-center text-xs text-muted-foreground">
              <Link href="/login" className="text-accent hover:underline">
                Back to log in
              </Link>
            </p>
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}

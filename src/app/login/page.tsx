import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      title="Log in to Deal Closer"
      subtitle="Access your freelancer dashboard, active deals, and receipts."
      configured={configured}
    >
      <LoginForm configured={configured} />

      {!configured && (
        <form action="/app">
          <Button type="submit" variant="outline" className="w-full">
            Preview dashboard shell
          </Button>
        </form>
      )}

      <p className="text-center text-xs text-muted-foreground">
        New to Deal Closer?{" "}
        <Link href="/signup" className="font-medium text-accent hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

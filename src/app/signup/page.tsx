import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      title="Create your freelancer account"
      subtitle="Clients never need an account to accept deals or pay milestones."
      configured={configured}
    >
      <SignupForm configured={configured} />

      <p className="text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

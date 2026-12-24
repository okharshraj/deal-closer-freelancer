"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/auth/alert";
import { getBrowserSupabase } from "@/lib/supabase/browser";

export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: String(form.get("email") ?? "").trim(),
        password: String(form.get("password") ?? ""),
      });

      if (!error) {
        router.replace("/app");
        router.refresh();
        return; // stay disabled while redirecting
      }
      setError(error.message);
    } catch {
      setError("We couldn’t log you in. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    // method="post" keeps the password out of the URL if submitted before JS loads
    <form method="post" onSubmit={handleSubmit}>
      <fieldset disabled={!configured || pending} className="space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@studio.com" required />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <Label htmlFor="password" className="mb-0">Password</Label>
            <Link href="/forgot-password" className="text-xs text-accent hover:underline">
              Forgot?
            </Link>
          </div>
          <Input id="password" name="password" type="password" autoComplete="current-password" placeholder="••••••••" required />
        </div>
        <Button type="submit" className="w-full">
          {pending ? "Logging in..." : "Log in"}
        </Button>
      </fieldset>
    </form>
  );
}

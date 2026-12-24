"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/auth/alert";
import { getBrowserSupabase } from "@/lib/supabase/browser";

export function SignupForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    if (!name) return setError("Enter your full name.");

    setPending(true);
    setError(null);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password: String(form.get("password") ?? ""),
        options: { data: { full_name: name } },
      });

      if (error) {
        setError(error.message);
      } else if (data.session) {
        router.replace("/app");
        router.refresh();
        return;
      } else {
        setSentTo(email);
      }
    } catch {
      setError("We couldn’t create your account. Check your connection and try again.");
    }
    setPending(false);
  }

  if (sentTo) {
    return (
      <Alert tone="success">
        Check <strong>{sentTo}</strong> for a verification link. If you already have an account, log in instead.
      </Alert>
    );
  }

  return (
    <form method="post" onSubmit={handleSubmit}>
      <fieldset disabled={!configured || pending} className="space-y-3">
        {error && <Alert tone="error">{error}</Alert>}
        <div>
          <Label htmlFor="name">Full name</Label>
          <Input id="name" name="name" autoComplete="name" placeholder="Aarav Mehta" maxLength={100} required />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" placeholder="you@studio.com" required />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} placeholder="Min. 8 characters" required />
        </div>
        <Button type="submit" className="w-full">
          {pending ? "Creating account..." : "Create account"}
        </Button>
      </fieldset>
    </form>
  );
}

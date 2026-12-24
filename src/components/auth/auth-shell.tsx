import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Props = {
  title: string;
  subtitle: string;
  configured: boolean;
  children: ReactNode;
};

export function AuthShell({ title, subtitle, configured, children }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-lg">{title}</CardTitle>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            {!configured && (
              <div className="space-y-1 rounded-md border border-warning/30 bg-warning-muted p-3 text-xs text-warning">
                <Badge tone="warning">Setup required</Badge>
                <p>
                  {process.env.NODE_ENV === "development"
                    ? "Add your Supabase keys to .env.local and restart the dev server."
                    : "Sign-in is unavailable right now. Please try again later."}
                </p>
              </div>
            )}
            {children}
          </CardContent>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}

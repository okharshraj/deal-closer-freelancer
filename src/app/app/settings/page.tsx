import Link from "next/link";
import { User, IndianRupee, Shield, SlidersHorizontal } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const settingsLinks = [
  { href: "/app/settings/profile", title: "Profile", desc: "Name, business name, category, and avatar.", icon: User },
  { href: "/app/settings/payments", title: "Payments (Razorpay)", desc: "Integration status, Test Mode disclosures, and OAuth setup.", icon: IndianRupee },
  { href: "/app/settings/security", title: "Security", desc: "Password management, sessions, and deletion requests.", icon: Shield },
  { href: "/app/settings/preferences", title: "Preferences", desc: "Theme, INR currency default, timezone, and email alerts.", icon: SlidersHorizontal },
];

export default function SettingsIndexPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Manage your freelancer profile, payments, security, and preferences.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {settingsLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href}>
              <Card className="h-full transition-colors hover:bg-surface-muted/40">
                <CardHeader className="space-y-2">
                  <Icon className="h-4 w-4 text-foreground" />
                  <CardTitle className="text-sm">{item.title}</CardTitle>
                  <CardDescription>{item.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

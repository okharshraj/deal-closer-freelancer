import Link from "next/link";
import {
  LayoutDashboard,
  FileText,
  Users,
  IndianRupee,
  Receipt,
  Settings,
  Plus,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const navItems = [
  { href: "/app", label: "Overview", icon: LayoutDashboard },
  { href: "/app/deals", label: "Deals", icon: FileText },
  { href: "/app/clients", label: "Clients", icon: Users },
  { href: "/app/payments", label: "Payments", icon: IndianRupee },
  { href: "/app/receipts", label: "Receipts", icon: Receipt },
  { href: "/app/settings/payments", label: "Payment Setup", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col border-r border-border bg-surface shrink-0">
        <div className="flex h-14 items-center justify-between px-4 border-b border-border">
          <Logo href="/app" />
        </div>
        <div className="p-3">
          <Link href="/app/deals/new">
            <Button className="w-full" size="sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New deal
            </Button>
          </Link>
        </div>
        <nav aria-label="Dashboard navigation" className="flex-1 space-y-0.5 px-3 py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border p-4 space-y-2">
          <div className="flex items-center justify-between">
            <Badge tone="warning" dot>Test Mode</Badge>
            <ThemeToggle />
          </div>
          <p className="text-[11px] text-muted-foreground leading-4">
            Live Razorpay payouts disabled pending Partner OAuth approval.
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex md:hidden h-14 items-center justify-between border-b border-border bg-surface px-4">
        <Logo href="/app" />
        <div className="flex items-center gap-2">
          <Badge tone="warning">Test</Badge>
          <ThemeToggle />
          <Link href="/app/deals/new">
            <Button size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-8">{children}</div>
      </main>
    </div>
  );
}

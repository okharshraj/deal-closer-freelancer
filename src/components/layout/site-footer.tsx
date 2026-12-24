import Link from "next/link";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="text-xs leading-5 text-muted-foreground max-w-[240px]">
              One shareable link for Indian freelancers to agree on scope, collect advances, share previews, and deliver
              final files after verified payment.
            </p>
            <p className="text-[11px] text-muted-foreground">
              Deal Closer is not an escrow service and never holds client funds.
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Product</h4>
            <ul className="space-y-2 text-sm text-foreground">
              <li><Link href="/features" className="hover:text-accent">Features</Link></li>
              <li><Link href="/how-it-works" className="hover:text-accent">How it works</Link></li>
              <li><Link href="/pricing" className="hover:text-accent">Pricing</Link></li>
              <li><Link href="/security" className="hover:text-accent">Security</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Legal (Drafts)</h4>
            <ul className="space-y-2 text-sm text-foreground">
              <li><Link href="/privacy" className="hover:text-accent">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-accent">Terms of Service</Link></li>
              <li><Link href="/contact" className="hover:text-accent">Contact & Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Get Started</h4>
            <ul className="space-y-2 text-sm text-foreground">
              <li><Link href="/signup" className="hover:text-accent">Create an account</Link></li>
              <li><Link href="/login" className="hover:text-accent">Log in</Link></li>
              <li><Link href="/app" className="hover:text-accent">Freelancer dashboard</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Deal Closer. All rights reserved.</p>
          <p>Built for independent creative professionals in India (INR).</p>
        </div>
      </div>
    </footer>
  );
}

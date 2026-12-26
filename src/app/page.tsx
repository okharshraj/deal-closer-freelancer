import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Check,
  FileLock2,
  ImageOff,
  IndianRupee,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DealCalculator } from "@/components/marketing/deal-calculator";
import { WorkflowExplorer } from "@/components/marketing/workflow-explorer";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { FadeIn, HeroStagger } from "@/components/motion/reveal";

const steps = [
  { n: "01", title: "Create and share a deal link", desc: "Add scope, deliverables, amount and timeline. Send one link to your client." },
  { n: "02", title: "Client accepts and pays", desc: "They confirm with an email OTP and pay through Razorpay by UPI, card or netbanking." },
  { n: "03", title: "Both get a receipt", desc: "Each receipt carries a cryptographic hash and a public verification link." },
];

const features = [
  { icon: ImageOff, title: "No fake payment screenshots", desc: "Payment status comes from Razorpay, not from an image in your chat." },
  { icon: Lock, title: "Terms locked upfront", desc: "Price, deliverables and milestones are fixed once your client accepts." },
  { icon: ShieldCheck, title: "Public receipt verification", desc: "Anyone with the receipt code can check it at /verify/[code]." },
  { icon: IndianRupee, title: "Made for Razorpay and UPI", desc: "Collect the advance before you start and the balance before you hand over." },
  { icon: RefreshCw, title: "Revision limits that count", desc: "Every change is counted against the number you both agreed on." },
  { icon: FileLock2, title: "Files unlock after payment", desc: "Clients preview first. Final downloads open once the balance is paid." },
];

const plans = [
  {
    name: "Free",
    price: "₹0",
    cta: "Start free",
    items: ["2 completed deals a month", "Client links and OTP acceptance", "Verifiable receipts"],
  },
  {
    name: "Pro",
    price: "₹299",
    cta: "Get started",
    items: ["Higher monthly deal allowance", "Full history and client overview", "Priority support when live"],
  },
];

const btn = "inline-flex h-11 items-center justify-center rounded-md px-5 text-sm font-medium";
const primaryBtn = `${btn} bg-primary text-primary-foreground hover:opacity-90`;
const outlineBtn = `${btn} border border-border bg-background text-foreground hover:bg-surface-muted`;
const heading = "text-2xl font-semibold tracking-tight sm:text-3xl";
const container = "mx-auto max-w-5xl px-4 sm:px-6";

async function verifyReceipt(formData: FormData) {
  "use server";
  const code = String(formData.get("code") ?? "").trim();
  if (code) redirect(`/verify/${encodeURIComponent(code)}`);
}

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <ScrollProgress />
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border pb-16 pt-20 md:pb-24 md:pt-28">
          <div className={`${container} text-center`}>
            <HeroStagger delay={0}>
              <p className="inline-block rounded-md border border-border px-3 py-1 text-xs text-muted-foreground">
                Built for Indian freelancers and agencies
              </p>
              <h1 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold tracking-tight md:text-6xl">
                Lock project terms. Get paid without chasing.
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
                Send a clean deal link, collect advances via Razorpay, and issue tamper-proof
                cryptographic receipts clients can verify in one click.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/signup" className={primaryBtn}>Start free</Link>
                <Link href="/how-it-works" className={outlineBtn}>See how it works</Link>
              </div>
            </HeroStagger>

            {/* Sample receipt */}
            <HeroStagger delay={0.1}>
              <div className="receipt-paper mx-auto mt-14 max-w-md p-6 text-left">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-muted-foreground">Sample · DC-2041</span>
                  <span className="status-success inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium">
                    <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    Paid &amp; Verified
                  </span>
                </div>
                <p className="mt-5 text-sm text-muted-foreground">Brand film edit for Ananya Sharma</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">₹25,000.00</p>
                <hr className="receipt-divider my-5" />
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Terms</dt>
                    <dd>Locked</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Receipt hash</dt>
                    <dd className="font-mono text-xs">sha256: 8f4e...9a2b</dd>
                  </div>
                </dl>
              </div>
            </HeroStagger>
          </div>
        </section>

        {/* How it works */}
        <section className="border-b border-border py-20">
          <div className={container}>
            <h2 className={heading}>How it works</h2>
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((step) => (
                <li key={step.n} className="rounded-lg border border-border bg-surface p-6">
                  <span className="font-mono text-xs text-muted-foreground">{step.n}</span>
                  <h3 className="mt-4 font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.desc}</p>
                </li>
              ))}
            </ol>
            <div className="mt-10">
              <FadeIn>
                <WorkflowExplorer />
              </FadeIn>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-b border-border py-20">
          <div className={container}>
            <h2 className={heading}>What it protects you from</h2>
            <div className="mt-8 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-surface p-6">
                  <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-4 font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Calculator */}
        <section className="border-b border-border py-20">
          <div className={container}>
            <h2 className={heading}>See your split before you send</h2>
            <p className="mb-8 mt-2 text-muted-foreground">
              Move the slider to preview the advance and final balance.
            </p>
            <DealCalculator />
          </div>
        </section>

        {/* Verification callout */}
        <section className="border-b border-border bg-surface-muted py-12">
          <div className={`${container} flex flex-col gap-6 md:flex-row md:items-center md:justify-between`}>
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Got a receipt? Check it.</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Enter the code to confirm the receipt has not been altered.
              </p>
            </div>
            <form action={verifyReceipt} className="flex gap-2">
              <input
                name="code"
                required
                aria-label="Receipt code"
                placeholder="Receipt code"
                className="h-11 min-w-0 flex-1 rounded-md border border-border bg-background px-3 font-mono text-sm md:w-64"
              />
              <button type="submit" className={primaryBtn}>Verify</button>
            </form>
          </div>
        </section>

        {/* Pricing */}
        <section className="border-b border-border py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6">
            <h2 className={heading}>Start free. Upgrade when busy.</h2>
            <p className="mt-2 text-muted-foreground">No commissions. No escrow.</p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {plans.map((plan) => (
                <div key={plan.name} className="surface-card flex flex-col p-6">
                  <h3 className="font-semibold">{plan.name}</h3>
                  <p className="mt-3 text-4xl font-semibold tabular-nums tracking-tight">
                    {plan.price}
                    <span className="text-sm font-normal text-muted-foreground"> / month</span>
                  </p>
                  <ul className="mb-8 mt-6 space-y-3 text-sm text-muted-foreground">
                    {plan.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <Check className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/signup"
                    className={`${plan.name === "Pro" ? primaryBtn : outlineBtn} mt-auto`}
                  >
                    {plan.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="py-20 text-center">
          <div className={container}>
            <h2 className={heading}>Close your next client deal cleanly.</h2>
            <Link href="/signup" className={`${primaryBtn} mt-6`}>Create your first deal</Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

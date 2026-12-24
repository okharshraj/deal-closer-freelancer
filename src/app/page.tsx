import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  FileLock2,
  IndianRupee,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DealPreviewCard } from "@/components/marketing/deal-preview-card";
import { DealCalculator } from "@/components/marketing/deal-calculator";
import { WorkflowExplorer } from "@/components/marketing/workflow-explorer";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { Button } from "@/components/ui/button";
import { FadeIn, HeroStagger } from "@/components/motion/reveal";

const showcase = [
  {
    src: "/images/video-editing.jpg",
    alt: "Video editor working on a timeline across studio monitors",
    title: "Video editors",
    caption: "Send watermarked cuts. Unlock 4K after payment.",
  },
  {
    src: "/images/graphic-design.jpg",
    alt: "Graphic designer working with layouts and color swatches",
    title: "Graphic designers",
    caption: "Cap revisions upfront. Deliver source files cleanly.",
  },
  {
    src: "/images/creative-team.jpg",
    alt: "Creative professionals reviewing project work together",
    title: "New client deals",
    caption: "Replace WhatsApp guesswork with one clean link.",
  },
];

const pillars = [
  {
    icon: ShieldCheck,
    title: "Scope locked in one click",
    desc: "Clients verify with email OTP and accept the exact price and deliverables.",
  },
  {
    icon: IndianRupee,
    title: "Advances before you start",
    desc: "Track advance and balance payments cleanly without chasing screenshots.",
  },
  {
    icon: RefreshCw,
    title: "No endless revisions",
    desc: "Every change counts toward your agreed revision limit.",
  },
  {
    icon: FileLock2,
    title: "Files unlock after payment",
    desc: "Preview first. Final downloads open only after the balance is paid.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ScrollProgress />
      <SiteHeader />

      <main className="flex-1">
        {/* HERO — Bold, clean, high-contrast with interactive simulator */}
        <section className="relative overflow-hidden border-b border-border bg-surface">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-accent/[0.07] blur-3xl"
          />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-12 md:items-center md:py-24 lg:py-28">
            <div className="space-y-8 md:col-span-6">
              <div className="space-y-5">
                <HeroStagger delay={0}>
                  <h1 className="text-5xl font-semibold tracking-[-0.04em] text-foreground sm:text-6xl leading-[1.03]">
                    Get paid like a pro, not a chat thread.
                  </h1>
                </HeroStagger>
                <HeroStagger delay={0.08}>
                  <p className="text-lg leading-relaxed text-muted-foreground max-w-md">
                    One link to lock scope, collect your advance, share previews, and deliver final files only after payment.
                  </p>
                </HeroStagger>
              </div>

              <HeroStagger delay={0.16}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link href="/signup">
                    <Button size="lg" className="h-12 w-full sm:w-auto px-7 text-[15px]">
                      Create your first deal
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </Link>
                  <Link href="/how-it-works">
                    <Button variant="ghost" size="lg" className="h-12 w-full sm:w-auto px-5 text-[15px]">
                      See how it works
                    </Button>
                  </Link>
                </div>
              </HeroStagger>
            </div>

            <div className="md:col-span-6 lg:pl-8">
              <DealPreviewCard />
            </div>
          </div>
        </section>

        {/* FULL-VISUAL PHOTO BENTO — Editorial cards with text over imagery */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <FadeIn>
              <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Built for independent creatives.
                </h2>
                <p className="text-sm text-muted-foreground">No client signup. Works on any phone.</p>
              </div>
            </FadeIn>

            <div className="grid gap-5 md:grid-cols-3">
              {showcase.map((item, idx) => (
                <FadeIn key={item.title} delay={idx * 0.08}>
                  <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-sm">
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white space-y-1.5">
                      <h3 className="text-xl font-semibold tracking-tight">{item.title}</h3>
                      <p className="text-sm text-white/80 leading-snug">{item.caption}</p>
                    </div>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* HIGH-CONTRAST BAND — Split Calculator */}
        <section className="bg-[#0B0F17] text-white py-20 sm:py-24">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-10">
            <FadeIn>
              <div className="text-center space-y-3 max-w-xl mx-auto">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                  See your split before you send.
                </h2>
                <p className="text-sm text-white/65 sm:text-base">
                  Slide your project value to preview the advance and final balance.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.08}>
              <div className="text-foreground">
                <DealCalculator />
              </div>
            </FadeIn>
          </div>
        </section>

        {/* 4 PILLARS — Clean, open, scannable */}
        <section className="border-b border-border bg-surface py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <FadeIn>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl max-w-xl mb-14">
                Everything a deal needs. Nothing you don&apos;t.
              </h2>
            </FadeIn>

            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <FadeIn key={item.title} delay={idx * 0.06}>
                    <div className="space-y-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-background text-foreground">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-semibold tracking-tight text-foreground">{item.title}</h3>
                      <p className="text-sm leading-6 text-muted-foreground">{item.desc}</p>
                    </div>
                  </FadeIn>
                );
              })}
            </div>
          </div>
        </section>

        {/* INTERACTIVE FLOW EXPLORER */}
        <section className="border-b border-border py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <FadeIn>
              <div className="max-w-xl space-y-2">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  From link to payout in 7 steps.
                </h2>
                <p className="text-sm text-muted-foreground sm:text-base">
                  Tap any step to see how both sides move forward.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.08}>
              <WorkflowExplorer />
            </FadeIn>
          </div>
        </section>

        {/* PRICING — Ultra clean */}
        <section className="bg-surface py-20 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <FadeIn>
              <div className="text-center space-y-2 mb-12">
                <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
                  Start free. Upgrade when busy.
                </h2>
                <p className="text-sm text-muted-foreground">No commissions. No escrow.</p>
              </div>
            </FadeIn>

            <div className="grid gap-6 md:grid-cols-2">
              <FadeIn delay={0.05}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-border bg-background p-8 transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                  <div className="space-y-5">
                    <h3 className="text-lg font-semibold text-foreground">Free</h3>
                    <p className="text-5xl font-semibold tabular-nums tracking-tight text-foreground">
                      ₹0<span className="text-sm font-normal text-muted-foreground"> / mo</span>
                    </p>
                    <ul className="space-y-3 pt-4 text-sm text-muted-foreground">
                      <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-foreground" /> 2 completed deals / month</li>
                      <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-foreground" /> Client links &amp; OTP acceptance</li>
                      <li className="flex items-center gap-2.5"><Check className="h-4 w-4 text-foreground" /> Verifiable receipts</li>
                    </ul>
                  </div>
                  <Link href="/signup" className="mt-8">
                    <Button variant="outline" size="lg" className="w-full h-11">Start free</Button>
                  </Link>
                </div>
              </FadeIn>

              <FadeIn delay={0.12}>
                <div className="flex h-full flex-col justify-between rounded-2xl border border-foreground bg-primary p-8 text-primary-foreground transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
                  <div className="space-y-5">
                    <h3 className="text-lg font-semibold">Pro</h3>
                    <p className="text-5xl font-semibold tabular-nums tracking-tight">
                      ₹299<span className="text-sm font-normal opacity-70"> / mo</span>
                    </p>
                    <ul className="space-y-3 pt-4 text-sm opacity-85">
                      <li className="flex items-center gap-2.5"><Check className="h-4 w-4" /> Higher monthly deal allowance</li>
                      <li className="flex items-center gap-2.5"><Check className="h-4 w-4" /> Full history &amp; client overview</li>
                      <li className="flex items-center gap-2.5"><Check className="h-4 w-4" /> Priority support when live</li>
                    </ul>
                  </div>
                  <Link href="/signup" className="mt-8">
                    <Button variant="secondary" size="lg" className="w-full h-11">
                      Get started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* CLOSING CTA */}
        <section className="py-24 px-4 sm:px-6">
          <FadeIn>
            <div className="mx-auto max-w-4xl rounded-3xl bg-[#0B0F17] px-6 py-16 text-center text-white sm:px-12 space-y-6">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
                Send your next deal in 60 seconds.
              </h2>
              <p className="mx-auto max-w-md text-sm text-white/70 sm:text-base">
                Create a link, lock the scope, get paid with peace of mind.
              </p>
              <Link href="/signup" className="inline-block">
                <Button size="lg" className="h-12 bg-white text-[#0B0F17] hover:bg-white/90 px-8 text-[15px]">
                  Create your first deal
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </FadeIn>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight } from "lucide-react";

const steps = [
  {
    num: "01",
    title: "Create the deal",
    desc: "Set client details, scope, deliverables, INR amount, advance split, and revision limit.",
    detail: "Drafts are fully editable until published. Commercial terms are computed in integer paise and validated server-side.",
    actor: "Freelancer",
  },
  {
    num: "02",
    title: "Share one link",
    desc: "Send the private link on WhatsApp or email. Your client never needs to sign up.",
    detail: "Every published deal gets a 256-bit unguessable token so nobody can enumerate or guess another client's project.",
    actor: "Freelancer → Client",
  },
  {
    num: "03",
    title: "Accept & pay advance",
    desc: "Client verifies email with a 6-digit OTP, locks the terms, and pays the advance.",
    detail: "Accepted scope, price, and due date become immutable via a PostgreSQL trigger. Advance capture is confirmed strictly by webhook.",
    actor: "Client",
  },
  {
    num: "04",
    title: "Upload preview & final",
    desc: "Add a watermarked preview copy alongside the private final deliverable.",
    detail: "The deal cannot enter Review until BOTH files are safely uploaded to private storage buckets.",
    actor: "Freelancer",
  },
  {
    num: "05",
    title: "Review & approve",
    desc: "Client requests revisions within the limit or approves the preview.",
    detail: "Every revision increments the counter up to the agreed cap. Out-of-scope work requires a new deal.",
    actor: "Client",
  },
  {
    num: "06",
    title: "Collect the balance",
    desc: "Remaining balance is paid via Razorpay and verified directly by the server.",
    detail: "Authorized payments are never treated as captured. Replay events are deduplicated safely.",
    actor: "Client",
  },
  {
    num: "07",
    title: "Unlock final files",
    desc: "Five-minute signed download links open automatically with a verifiable receipt.",
    detail: "A tamper-evident HMAC receipt link is issued without exposing client emails or private deliverable paths.",
    actor: "System",
  },
];

export function WorkflowExplorer() {
  const [active, setActive] = React.useState(0);
  const current = steps[active] ?? steps[0]!;

  return (
    <div className="space-y-6">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
        {steps.map((step, idx) => {
          const isActive = idx === active;
          return (
            <button
              key={step.num}
              type="button"
              onClick={() => setActive(idx)}
              className={`relative rounded-md border px-3 py-3 text-left transition-colors ${
                isActive ? "border-foreground text-foreground" : "border-border bg-surface text-muted-foreground hover:text-foreground"
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="workflow-active-bg"
                  transition={{ type: "spring", stiffness: 320, damping: 30 }}
                  className="absolute inset-0 rounded-[5px] bg-surface-muted"
                />
              ) : null}
              <div className="relative z-10 space-y-1">
                <span className="block text-[11px] font-mono tabular-nums text-muted-foreground">{step.num}</span>
                <span className="block text-xs font-semibold leading-snug">{step.title}</span>
              </div>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.num}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-7"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="font-mono tabular-nums font-medium text-foreground">Step {current.num}</span>
              <span>·</span>
              <span>{current.actor}</span>
            </div>
            <h3 className="text-lg font-semibold tracking-tight text-foreground">{current.title}</h3>
            <p className="text-sm leading-6 text-foreground/90">{current.desc}</p>
            <p className="text-xs leading-5 text-muted-foreground">{current.detail}</p>
          </div>

          <button
            type="button"
            onClick={() => setActive((i) => (i + 1) % steps.length)}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-md border border-border bg-background px-4 py-2 text-xs font-medium text-foreground hover:bg-surface-muted transition-colors sm:self-center"
          >
            {active === steps.length - 1 ? "Back to step 01" : "Next step"}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

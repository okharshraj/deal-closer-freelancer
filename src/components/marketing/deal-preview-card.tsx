"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  FileLock2,
  FileCheck2,
  Lock,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  Unlock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface Stage {
  label: string;
  badge: string;
  badgeTone: "neutral" | "accent" | "warning" | "success";
  advanceStatus: string;
  balanceStatus: string;
  footer: string;
  unlocked?: boolean;
}

const stages: Stage[] = [
  {
    label: "Scope accepted (Email OTP)",
    badge: "Awaiting Client",
    badgeTone: "accent",
    advanceStatus: "Pending",
    balanceStatus: "Locked",
    footer: "Client verifies email with 6-digit OTP to lock terms",
  },
  {
    label: "Advance payment verified — ₹4,000",
    badge: "In Progress",
    badgeTone: "accent",
    advanceStatus: "Paid",
    balanceStatus: "Pending",
    footer: "Advance confirmed by server webhook. Upload preview & final.",
  },
  {
    label: "Watermarked preview approved",
    badge: "In Review",
    badgeTone: "warning",
    advanceStatus: "Paid",
    balanceStatus: "Pending",
    footer: "Final_Cut_4K.mp4 stays locked while client reviews preview",
  },
  {
    label: "Remaining balance paid — ₹6,000",
    badge: "Balance Due",
    badgeTone: "warning",
    advanceStatus: "Paid",
    balanceStatus: "Due",
    footer: "Final_Cut_4K.mp4 locked until balance is verified",
  },
  {
    label: "Final 4K deliverable unlocked",
    badge: "Completed",
    badgeTone: "success",
    advanceStatus: "Paid",
    balanceStatus: "Paid",
    footer: "Final_Cut_4K.mp4 unlocked (5-min signed URL) + receipt issued",
    unlocked: true,
  },
];

export function DealPreviewCard() {
  const [currentIdx, setCurrentIdx] = React.useState(3);
  const stage = stages[currentIdx] ?? stages[3]!;
  const progressPct = Math.round(((currentIdx + 1) / stages.length) * 100);

  function advance() {
    setCurrentIdx((prev) => (prev + 1 < stages.length ? prev + 1 : 0));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
    >
      <Card className="overflow-hidden border border-border bg-surface shadow-sm transition-shadow duration-300 hover:shadow-md">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-border bg-surface-muted/60 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-muted-foreground">DC-8F4A21C9</span>
            <span className="text-xs text-muted-foreground">·</span>
            <span className="text-xs text-muted-foreground">Interactive demo</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.badge}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
            >
              <Badge tone={stage.badgeTone} dot>
                {stage.badge}
              </Badge>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Animated progress rail */}
        <div className="h-1 w-full bg-surface-muted overflow-hidden">
          <motion.div
            className={stage.unlocked ? "h-full bg-success" : "h-full bg-foreground"}
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 220, damping: 28 }}
          />
        </div>

        <div className="p-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-muted-foreground">YouTube Documentary Edit (12 min)</p>
            <div className="mt-1 flex items-baseline justify-between gap-4">
              <h3 className="text-lg font-semibold tracking-tight text-foreground">Creator Studio</h3>
              <span className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">₹10,000</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-surface-muted/40 p-3 transition-colors">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Advance (40%)</span>
                <span
                  className={
                    stage.advanceStatus === "Paid" ? "text-success font-medium" : "text-muted-foreground font-medium"
                  }
                >
                  {stage.advanceStatus}
                </span>
              </div>
              <p className="mt-1 text-base font-semibold tabular-nums text-foreground">₹4,000</p>
            </div>
            <div className="rounded-md border border-border bg-surface-muted/40 p-3 transition-colors">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Balance (60%)</span>
                <span
                  className={
                    stage.balanceStatus === "Paid"
                      ? "text-success font-medium"
                      : stage.balanceStatus === "Due"
                      ? "text-warning font-medium"
                      : "text-muted-foreground font-medium"
                  }
                >
                  {stage.balanceStatus}
                </span>
              </div>
              <p className="mt-1 text-base font-semibold tabular-nums text-foreground">₹6,000</p>
            </div>
          </div>

          {/* Clickable steps */}
          <div className="space-y-1.5" role="group" aria-label="Interactive deal workflow steps">
            {stages.map((step, idx) => {
              const done = idx < currentIdx || (idx === currentIdx && step.unlocked);
              const current = idx === currentIdx && !step.unlocked;
              return (
                <motion.button
                  key={step.label}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  whileTap={{ scale: 0.99 }}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors ${
                    current
                      ? "bg-surface-muted text-foreground font-medium"
                      : "hover:bg-surface-muted/50"
                  }`}
                >
                  {done ? (
                    <motion.span
                      initial={{ scale: 0.6 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 18 }}
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                    </motion.span>
                  ) : current ? (
                    <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
                      <span className="absolute h-3 w-3 animate-ping rounded-full bg-warning/40" />
                      <span className="h-2 w-2 rounded-full bg-warning" />
                    </span>
                  ) : (
                    <Lock className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                  )}
                  <span className={done ? "text-foreground" : current ? "text-foreground" : "text-muted-foreground"}>
                    {step.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Live status footer */}
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.footer}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center justify-between gap-2 rounded-md border px-3.5 py-2.5 text-xs ${
                stage.unlocked
                  ? "border-success/30 bg-success-muted/60 text-success"
                  : "border-border bg-surface-muted/50 text-muted-foreground"
              }`}
            >
              <div className="flex items-center gap-2">
                {stage.unlocked ? (
                  <Unlock className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <FileLock2 className="h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
                )}
                <span>{stage.footer}</span>
              </div>
              {stage.unlocked ? (
                <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Interactive control */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-muted-foreground">Click any step above to test</span>
            <motion.button
              type="button"
              onClick={advance}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-muted transition-colors"
            >
              {stage.unlocked ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replay
                </>
              ) : (
                <>
                  Next step
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              )}
            </motion.button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatPaise, rupeesToPaise, computeSplitFromPercent } from "@/lib/domain/money";

const percents = [30, 40, 50, 60] as const;

export function DealCalculator() {
  const [total, setTotal] = React.useState(10000);
  const [advancePct, setAdvancePct] = React.useState<number>(40);

  const split = React.useMemo(() => {
    return computeSplitFromPercent(rupeesToPaise(total), advancePct);
  }, [total, advancePct]);

  return (
    <div className="rounded-lg border border-border bg-surface p-6 sm:p-8 shadow-card">
      <div className="grid gap-8 md:grid-cols-12 md:items-center">
        <div className="space-y-6 md:col-span-6">
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="calc-total" className="text-sm font-medium text-foreground">
                Project value
              </label>
              <span className="text-2xl font-semibold tabular-nums text-foreground">
                {formatPaise(split.totalPaise)}
              </span>
            </div>
            <input
              id="calc-total"
              type="range"
              min={2000}
              max={25000}
              step={500}
              value={total}
              onChange={(e) => setTotal(Number(e.target.value))}
              className="mt-4 w-full accent-foreground cursor-pointer"
            />
            <div className="mt-1.5 flex justify-between text-[11px] tabular-nums text-muted-foreground">
              <span>₹2,000</span>
              <span>₹12,500</span>
              <span>₹25,000</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Advance percentage</p>
            <div className="grid grid-cols-4 gap-2">
              {percents.map((p) => {
                const active = p === advancePct;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAdvancePct(p)}
                    className={`relative rounded-md border py-2 text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? "border-foreground text-primary-foreground"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="advance-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-[5px] bg-primary"
                      />
                    ) : null}
                    <span className="relative z-10">{p}%</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4 md:col-span-6">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-xs text-muted-foreground">Secured before work</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={split.advancePaise}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="mt-1 text-2xl font-semibold tabular-nums text-foreground"
                >
                  {formatPaise(split.advancePaise)}
                </motion.p>
              </AnimatePresence>
              <p className="mt-1 text-[11px] text-muted-foreground">Advance ({split.advancePercent}%)</p>
            </div>

            <div className="rounded-md border border-border bg-background p-4">
              <p className="text-xs text-muted-foreground">Before final unlock</p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={split.balancePaise}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  className="mt-1 text-2xl font-semibold tabular-nums text-foreground"
                >
                  {formatPaise(split.balancePaise)}
                </motion.p>
              </AnimatePresence>
              <p className="mt-1 text-[11px] text-muted-foreground">Balance ({100 - split.advancePercent}%)</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
              <motion.div
                className="h-full bg-foreground"
                animate={{ width: `${advancePct}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 28 }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Calculated in integer paise on the server — browser values are never trusted for Razorpay orders.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

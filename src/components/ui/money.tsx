import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormatMoneyOptions {
  currency?: "INR" | "USD" | "EUR" | "GBP" | (string & {});
  locale?: string;
  inMinorUnits?: boolean;
  showDecimals?: boolean;
  compact?: boolean;
  showSign?: boolean;
}

function toMajor(amount: number, inMinorUnits: boolean) {
  if (!Number.isFinite(amount)) return 0;
  const value = inMinorUnits ? amount / 100 : amount;
  // avoids "-₹0.00"
  return Math.abs(value) < 0.005 ? 0 : value;
}

function moneyParts(amount: number, options: FormatMoneyOptions = {}) {
  const {
    currency = "INR",
    locale = currency === "INR" ? "en-IN" : "en-US",
    inMinorUnits = false,
    showDecimals = true,
    compact = false,
    showSign = false,
  } = options;
  const digits = showDecimals ? 2 : 0;

  const parts = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    signDisplay: showSign ? "exceptZero" : "auto",
    minimumFractionDigits: compact ? 0 : digits,
    maximumFractionDigits: compact ? 1 : digits,
  }).formatToParts(toMajor(amount, inMinorUnits));

  // en-IN writes thousands as "T" in compact form; show "K" instead
  return parts.map((part) =>
    locale === "en-IN" && part.type === "compact" && part.value === "T"
      ? { ...part, value: "K" }
      : part
  );
}

const join = (parts: Intl.NumberFormatPart[]) => parts.map((p) => p.value).join("");

export function formatMoney(amount: number, options?: FormatMoneyOptions) {
  return join(moneyParts(amount, options));
}

const sizeClasses = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg tracking-tight",
  xl: "text-2xl tracking-tight",
  display: "text-4xl tracking-tight",
};

type AmountProps =
  | { amount: number; paise?: never }
  | { paise: number; amount?: never };

export type MoneyProps = React.HTMLAttributes<HTMLSpanElement> &
  FormatMoneyOptions &
  AmountProps & {
    mutedDecimals?: boolean;
    colored?: boolean;
    size?: keyof typeof sizeClasses;
    strikethrough?: boolean;
  };

export function Money({
  amount,
  paise,
  currency,
  locale,
  inMinorUnits,
  showDecimals,
  compact,
  showSign,
  mutedDecimals = false,
  colored = false,
  size,
  strikethrough = false,
  className,
  ...props
}: MoneyProps) {
  const isPaise = paise !== undefined;
  const raw = isPaise ? paise : (amount ?? 0);
  const minor = isPaise || Boolean(inMinorUnits);
  const parts = moneyParts(raw, {
    currency,
    locale,
    inMinorUnits: minor,
    showDecimals,
    compact,
    showSign,
  });
  const value = toMajor(raw, minor);

  const start = mutedDecimals && !compact ? parts.findIndex((p) => p.type === "decimal") : -1;
  const hasFraction = start !== -1;

  return (
    <span
      className={cn(
        "inline-flex items-baseline whitespace-nowrap font-sans font-medium tabular-nums",
        size && sizeClasses[size],
        colored &&
          (value > 0
            ? "text-emerald-700 dark:text-emerald-400"
            : value < 0
              ? "text-red-700 dark:text-red-400"
              : "text-muted-foreground"),
        strikethrough && "line-through",
        className
      )}
      {...props}
    >
      {hasFraction ? (
        <>
          <span>{join(parts.slice(0, start))}</span>
          <span className="text-[0.82em] font-normal opacity-60">
            {join(parts.slice(start, start + 2))}
          </span>
          {join(parts.slice(start + 2))}
        </>
      ) : (
        join(parts)
      )}
    </span>
  );
}

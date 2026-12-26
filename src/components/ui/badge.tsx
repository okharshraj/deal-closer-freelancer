import * as React from "react";
import { cn } from "@/lib/utils";
import { DEAL_STATUS_META, type DealStatus } from "@/lib/domain/state-machine";

const badgeBaseClasses =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium leading-4 tracking-tight transition-colors duration-150";

const variantStyles = {
  default: "border-border bg-surface-muted text-foreground",
  outline: "border-border bg-transparent text-muted-foreground",
  secondary: "border-transparent bg-surface-muted text-muted-foreground",
  success: "status-success",
  warning: "status-warning",
  destructive: "status-danger",
} as const;

type Variant = keyof typeof variantStyles;
type Tone = "neutral" | "accent" | "warning" | "success" | "danger";

export function badgeVariants({
  variant = "default",
  className,
}: {
  variant?: Variant | null;
  className?: string;
} = {}) {
  return cn(badgeBaseClasses, variantStyles[variant ?? "default"], className);
}

// Keeps the existing `tone` prop and DEAL_STATUS_META values working
const toneToVariant: Record<Tone, Variant> = {
  neutral: "secondary",
  accent: "default",
  warning: "warning",
  success: "success",
  danger: "destructive",
};

export function Badge({
  children,
  variant,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  variant?: Variant;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span className={badgeVariants({ variant: variant ?? toneToVariant[tone], className })}>
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function DealStatusBadge({ status }: { status: DealStatus }) {
  const meta = DEAL_STATUS_META[status];
  return (
    <Badge tone={meta.tone} dot>
      {meta.label}
    </Badge>
  );
}

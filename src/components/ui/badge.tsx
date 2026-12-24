import { cn } from "@/lib/utils";
import { DEAL_STATUS_META, type DealStatus } from "@/lib/domain/state-machine";

type Tone = "neutral" | "accent" | "warning" | "success" | "danger";

const toneStyles: Record<Tone, string> = {
  neutral: "bg-surface-muted text-muted-foreground border-border",
  accent: "bg-accent/10 text-accent border-accent/20",
  warning: "bg-warning-muted text-warning border-warning/25",
  success: "bg-success-muted text-success border-success/25",
  danger: "bg-danger-muted text-danger border-danger/25",
};

const dotStyles: Record<Tone, string> = {
  neutral: "bg-muted-foreground",
  accent: "bg-accent",
  warning: "bg-warning",
  success: "bg-success",
  danger: "bg-danger",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        toneStyles[tone],
        className
      )}
    >
      {dot ? <span className={cn("h-1.5 w-1.5 rounded-full", dotStyles[tone])} aria-hidden="true" /> : null}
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

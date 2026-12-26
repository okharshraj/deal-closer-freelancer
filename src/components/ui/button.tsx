import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type Variant =
  | "primary"
  | "default"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "destructive"
  | "accent"
  | "link";
type Size = "sm" | "md" | "default" | "lg" | "icon";

const baseClasses =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium tracking-tight cursor-pointer transition-all duration-150 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0";

const primary =
  "border border-transparent bg-primary text-primary-foreground shadow-[0_1px_2px_rgba(31,29,26,0.08)] hover:bg-[var(--primary-hover)]";
const destructive =
  "border border-transparent bg-[var(--destructive)] text-[color:var(--destructive-foreground)] hover:opacity-90";

const variantClasses: Record<Variant, string> = {
  primary,
  default: primary,
  secondary:
    "border border-border bg-[var(--secondary)] text-[color:var(--secondary-foreground)] hover:bg-[var(--surface-hover)]",
  outline:
    "border border-border bg-[var(--card)] text-foreground hover:border-[color:var(--border-strong)] hover:bg-[var(--secondary)]",
  ghost:
    "border border-transparent bg-transparent text-muted-foreground hover:bg-[var(--secondary)] hover:text-foreground",
  danger: destructive,
  destructive,
  accent:
    "border border-transparent bg-[var(--accent)] text-[color:var(--accent-foreground)] hover:opacity-90",
  link: "h-auto p-0 text-[color:var(--primary)] underline-offset-4 hover:underline",
};

const sizeClasses: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 py-2",
  default: "h-9 px-4 py-2",
  lg: "h-11 px-6 font-semibold",
  icon: "h-9 w-9 p-0",
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(baseClasses, sizeClasses[size], variantClasses[variant], className);
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading = false, disabled, children, ...props }, ref) => (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonVariants({ variant, size, className })}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  )
);
Button.displayName = "Button";

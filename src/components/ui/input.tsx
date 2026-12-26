import * as React from "react";
import { cn } from "@/lib/utils";

const fieldClasses =
  "flex w-full rounded-md border border-[color:var(--input)] bg-[var(--card)] px-3 text-sm text-foreground shadow-[0_1px_2px_rgba(31,29,26,0.02)] transition-colors duration-150 placeholder:text-[color:var(--subtle-foreground)] hover:border-[color:var(--border-strong)] focus-visible:border-[color:var(--ring)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:color-mix(in_srgb,var(--ring)_20%,transparent)] disabled:cursor-not-allowed disabled:bg-[var(--muted)] disabled:opacity-50 aria-[invalid=true]:border-[color:var(--destructive)] aria-[invalid=true]:focus-visible:ring-[color:color-mix(in_srgb,var(--destructive)_20%,transparent)]";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-xs font-medium text-foreground", className)} {...props} />;
}

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        fieldClasses,
        "h-9 py-1.5 tabular-nums file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea ref={ref} className={cn(fieldClasses, "min-h-[96px] py-2", className)} {...props} />
  )
);
Textarea.displayName = "Textarea";

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs text-[color:var(--destructive)]">
      {message}
    </p>
  );
}

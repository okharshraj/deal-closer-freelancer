import { formatPaise } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

export function Money({ paise, className }: { paise: number; className?: string }) {
  return <span className={cn("tabular-nums font-medium", className)}>{formatPaise(paise)}</span>;
}

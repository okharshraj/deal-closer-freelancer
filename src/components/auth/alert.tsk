import type { ReactNode } from "react";

const styles = {
  error: "border-red-500/30 bg-red-500/10 text-red-500",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
};

export function Alert({ tone, children }: { tone: keyof typeof styles; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`break-words rounded-md border p-3 text-xs ${styles[tone]}`}
    >
      {children}
    </div>
  );
}

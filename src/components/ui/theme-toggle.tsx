"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

// Must match the key read by the theme script in layout.tsx
const STORAGE_KEY = "dc-theme";

type Theme = "light" | "dark";

function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]";

export function ThemeToggle({
  variant = "icon",
  size = "md",
  className,
}: {
  variant?: "icon" | "segmented";
  size?: "sm" | "md";
  className?: string;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [theme, setTheme] = React.useState<Theme>("light");

  React.useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const saved = readSaved();
    applyTheme(saved === "dark" || saved === "light" ? saved : media.matches ? "dark" : "light");

    // keeps several toggles on one page in sync
    const sync = () => setTheme(root.classList.contains("dark") ? "dark" : "light");
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    sync();
    setMounted(true);

    const onSystemChange = (event: MediaQueryListEvent) => {
      if (!readSaved()) applyTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", onSystemChange);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", onSystemChange);
    };
  }, []);

  function choose(next: Theme) {
    applyTheme(next);
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // storage can be blocked
    }
  }

  const iconSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-block animate-pulse rounded-md bg-[var(--secondary)]",
          variant === "segmented" ? "h-[34px] w-[70px]" : iconSize,
          className
        )}
      />
    );
  }

  if (variant === "segmented") {
    return (
      <div
        role="group"
        aria-label="Theme"
        className={cn("inline-flex rounded-md border border-border bg-[var(--secondary)] p-0.5", className)}
      >
        {(["light", "dark"] as const).map((option) => {
          const Icon = option === "light" ? Sun : Moon;
          const label = option === "light" ? "Light theme" : "Dark theme";
          const active = theme === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              aria-label={label}
              aria-pressed={active}
              title={label}
              className={cn(
                "inline-flex h-7 w-8 items-center justify-center rounded",
                focusRing,
                active
                  ? "bg-[var(--card)] text-foreground shadow-[0_1px_2px_rgba(31,29,26,0.08)]"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    );
  }

  const dark = theme === "dark";
  const Icon = dark ? Sun : Moon;
  const label = dark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      onClick={() => choose(dark ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center rounded-md border border-border bg-[var(--card)] text-muted-foreground hover:bg-[var(--surface-hover)] hover:text-foreground active:scale-[0.97]",
        focusRing,
        iconSize,
        className
      )}
    >
      <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
    </button>
  );
}

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function maskClientName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "Client";
  const parts = trimmed.split(/\s+/);
  const first = parts[0] ?? "C";
  const maskedFirst = first.length <= 1 ? `${first}***` : `${first[0]}${"*".repeat(Math.min(first.length - 1, 4))}`;
  if (parts.length === 1) return maskedFirst;
  const last = parts[parts.length - 1] ?? "";
  const maskedLast = last ? `${last[0]}.` : "";
  return `${maskedFirst} ${maskedLast}`.trim();
}

export function buildWhatsAppShareUrl(dealTitle: string, dealUrl: string, advanceFormatted: string): string {
  const message = [
    `Hi! Here is your project deal link for "${dealTitle}".`,
    `You can review the scope, accept the terms via email OTP, and pay the advance (${advanceFormatted}) here:`,
    dealUrl,
  ].join("\n\n");
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/**
 * Integer-paise monetary helpers for INR.
 * Never perform financial calculations with floating-point rupees.
 */

export const MIN_DEAL_PAISE = 10_000; // ₹100
export const MAX_DEAL_PAISE = 50_000_000; // ₹5,00,000

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function rupeesToPaise(rupees: number): number {
  if (!Number.isFinite(rupees) || rupees <= 0) {
    throw new Error("Amount in rupees must be a positive finite number.");
  }
  const paise = Math.round(rupees * 100);
  if (!Number.isSafeInteger(paise) || paise <= 0) {
    throw new Error("Converted paise amount is invalid.");
  }
  return paise;
}

export function formatPaise(paise: number): string {
  if (!Number.isInteger(paise)) {
    throw new Error("Paise value must be an integer.");
  }
  const rupees = paise / 100;
  return paise % 100 === 0 ? inrWholeFormatter.format(rupees) : inrFormatter.format(rupees);
}

export interface ComputedSplit {
  totalPaise: number;
  advancePaise: number;
  balancePaise: number;
  advancePercent: number;
}

export function computeSplitFromPercent(totalPaise: number, advancePercent: number): ComputedSplit {
  assertValidTotalPaise(totalPaise);
  if (!Number.isFinite(advancePercent) || advancePercent < 10 || advancePercent > 100) {
    throw new Error("Advance percentage must be between 10% and 100%.");
  }
  const advancePaise = Math.round((totalPaise * advancePercent) / 100);
  const balancePaise = totalPaise - advancePaise;
  assertValidSplit(totalPaise, advancePaise, balancePaise);
  return {
    totalPaise,
    advancePaise,
    balancePaise,
    advancePercent: Math.round((advancePaise / totalPaise) * 100),
  };
}

export function assertValidTotalPaise(totalPaise: number): void {
  if (!Number.isInteger(totalPaise) || totalPaise < MIN_DEAL_PAISE || totalPaise > MAX_DEAL_PAISE) {
    throw new Error(`Total amount must be between ${formatPaise(MIN_DEAL_PAISE)} and ${formatPaise(MAX_DEAL_PAISE)}.`);
  }
}

export function assertValidSplit(totalPaise: number, advancePaise: number, balancePaise: number): void {
  assertValidTotalPaise(totalPaise);
  if (!Number.isInteger(advancePaise) || advancePaise <= 0) {
    throw new Error("Advance amount must be a positive integer in paise.");
  }
  if (!Number.isInteger(balancePaise) || balancePaise < 0) {
    throw new Error("Balance amount must be a non-negative integer in paise.");
  }
  if (advancePaise + balancePaise !== totalPaise) {
    throw new Error("Advance and balance amounts must sum exactly to the total amount.");
  }
}

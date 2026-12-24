/**
 * Server-authoritative Deal Lifecycle State Machine.
 * All transitions must pass through these checks before persisting.
 */

export type DealStatus =
  | "draft"
  | "sent"
  | "active"
  | "review"
  | "balance_due"
  | "completed"
  | "cancelled"
  | "expired";

export type PaymentStatus =
  | "created"
  | "pending"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded";

export interface DealTransitionContext {
  status: DealStatus;
  acceptedTermsHash: string | null;
  advanceCaptured: boolean;
  balanceCaptured: boolean;
  hasPreviewFile: boolean;
  hasFinalFile: boolean;
  revisionLimit: number;
  revisionsUsed: number;
}

export interface TransitionResult {
  allowed: boolean;
  nextStatus?: DealStatus;
  reason?: string;
}

export const DEAL_STATUS_META: Record<
  DealStatus,
  { label: string; tone: "neutral" | "accent" | "warning" | "success" | "danger"; description: string }
> = {
  draft: { label: "Draft", tone: "neutral", description: "Editable draft. Not yet visible to the client." },
  sent: { label: "Awaiting Client", tone: "accent", description: "Link shared. Waiting for OTP acceptance and advance payment." },
  active: { label: "In Progress", tone: "accent", description: "Advance verified. Upload preview and final files to begin review." },
  review: { label: "In Review", tone: "warning", description: "Watermarked preview shared. Waiting for approval or revision." },
  balance_due: { label: "Balance Due", tone: "warning", description: "Preview approved. Waiting for verified balance payment." },
  completed: { label: "Completed", tone: "success", description: "Balance verified. Final files unlocked and receipt issued." },
  cancelled: { label: "Cancelled", tone: "danger", description: "Deal cancelled per cancellation terms." },
  expired: { label: "Expired", tone: "neutral", description: "Deal link expired before acceptance." },
};

export function canPublishDeal(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status !== "draft") {
    return { allowed: false, reason: "Only draft deals can be published." };
  }
  return { allowed: true, nextStatus: "sent" };
}

export function canActivateDeal(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status !== "sent") {
    return { allowed: false, reason: "Deal must be in 'sent' state to activate." };
  }
  if (!ctx.acceptedTermsHash) {
    return { allowed: false, reason: "Client must accept the exact terms before activation." };
  }
  if (!ctx.advanceCaptured) {
    return { allowed: false, reason: "Advance payment must be verified as captured by the server." };
  }
  return { allowed: true, nextStatus: "active" };
}

export function canSubmitForReview(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status !== "active" && ctx.status !== "review") {
    return { allowed: false, reason: "Deal must be active or in review to submit deliverables." };
  }
  if (!ctx.hasPreviewFile || !ctx.hasFinalFile) {
    return {
      allowed: false,
      reason: "Both a watermarked preview file and the final deliverable must be uploaded before review.",
    };
  }
  return { allowed: true, nextStatus: "review" };
}

export function canRequestRevision(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status !== "review") {
    return { allowed: false, reason: "Revisions can only be requested while the deal is in review." };
  }
  if (ctx.revisionsUsed >= ctx.revisionLimit) {
    return {
      allowed: false,
      reason: "All included revisions have been used. Additional changes require a new deal.",
    };
  }
  return { allowed: true, nextStatus: "review" };
}

export function canApprovePreview(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status !== "review") {
    return { allowed: false, reason: "Only deals in review can have their preview approved." };
  }
  if (!ctx.hasPreviewFile || !ctx.hasFinalFile) {
    return { allowed: false, reason: "Final deliverable must exist before requesting balance payment." };
  }
  return { allowed: true, nextStatus: "balance_due" };
}

export function canCompleteDeal(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status !== "balance_due") {
    return { allowed: false, reason: "Preview must be approved before completing the deal." };
  }
  if (!ctx.balanceCaptured) {
    return { allowed: false, reason: "Balance payment must be verified as captured by the server." };
  }
  if (!ctx.hasFinalFile) {
    return { allowed: false, reason: "Final deliverable file is missing." };
  }
  return { allowed: true, nextStatus: "completed" };
}

export function canCancelDeal(ctx: DealTransitionContext): TransitionResult {
  if (ctx.status === "completed" || ctx.status === "cancelled" || ctx.status === "expired") {
    return { allowed: false, reason: `Deal in '${ctx.status}' state cannot be cancelled.` };
  }
  return { allowed: true, nextStatus: "cancelled" };
}

export function canEditCommercialTerms(acceptedTermsHash: string | null): boolean {
  return acceptedTermsHash === null;
}

export function canUnlockFinalFile(ctx: Pick<DealTransitionContext, "status" | "balanceCaptured" | "hasFinalFile">): boolean {
  return ctx.status === "completed" && ctx.balanceCaptured && ctx.hasFinalFile;
}

import { z } from "zod";
import { MIN_DEAL_PAISE, MAX_DEAL_PAISE } from "@/lib/domain/money";

export const CATEGORY_VALUES = [
  "video_editing",
  "graphic_design",
  "thumbnail_design",
  "motion_graphics",
  "other",
] as const;

export const CATEGORY_LABELS: Record<(typeof CATEGORY_VALUES)[number], string> = {
  video_editing: "Video Editing",
  graphic_design: "Graphic Design",
  thumbnail_design: "Thumbnail Design",
  motion_graphics: "Motion Graphics",
  other: "Creative Services",
};

export const createDealSchema = z
  .object({
    clientName: z.string().trim().min(1, "Client name is required").max(120),
    clientEmail: z.string().trim().email("Enter a valid client email"),
    projectTitle: z.string().trim().min(3, "Project title must be at least 3 characters").max(180),
    description: z.string().trim().max(2000).optional().default(""),
    scope: z.string().trim().min(10, "Describe the agreed scope clearly").max(5000),
    deliverables: z.string().trim().min(3, "List the expected deliverables").max(3000),
    category: z.enum(CATEGORY_VALUES).default("video_editing"),
    dueDate: z.string().optional().nullable(),
    totalRupees: z
      .number({ invalid_type_error: "Enter a valid amount" })
      .finite()
      .min(MIN_DEAL_PAISE / 100, "Minimum deal value is ₹100")
      .max(MAX_DEAL_PAISE / 100, "Maximum deal value is ₹5,00,000"),
    advancePercent: z.number().min(10, "Advance must be at least 10%").max(100, "Advance cannot exceed 100%"),
    revisionLimit: z.number().int().min(0).max(10).default(2),
    cancellationTerms: z.string().trim().max(3000).optional().default(""),
    termsText: z.string().trim().max(5000).optional().default(""),
  });

export type CreateDealInput = z.infer<typeof createDealSchema>;

export const otpSendSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const otpVerifySchema = z.object({
  email: z.string().trim().email(),
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

export const revisionRequestSchema = z.object({
  message: z.string().trim().min(5, "Please describe the changes needed").max(2000),
});

export const onboardingSchema = z.object({
  name: z.string().trim().min(2).max(120),
  businessName: z.string().trim().min(2).max(120),
  category: z.enum(CATEGORY_VALUES),
});

import { z } from "zod";

export const discoveryFilterSchema = z
  .object({
    ageMin: z.coerce.number().int().min(18).max(95).optional(),
    ageMax: z.coerce.number().int().min(18).max(95).optional(),
    country: z.string().trim().max(80).optional(),
    city: z.string().trim().max(80).optional(),
    state: z.string().trim().max(80).optional(),
    maritalStatus: z
      .enum([
        "never_married",
        "divorced",
        "widowed",
        "separated",
        "awaiting_divorce",
        "other",
        "prefer_not_to_say",
      ])
      .optional(),
    religion: z.string().trim().max(60).optional(),
    community: z.string().trim().max(80).optional(),
    subCommunity: z.string().trim().max(80).optional(),
    motherTongue: z.string().trim().max(60).optional(),
    educationLevel: z.string().trim().max(80).optional(),
    professionCategory: z.string().trim().max(100).optional(),
    query: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).max(100).default(1),
    pageSize: z.coerce.number().int().min(1).max(24).default(12),
  })
  .strict()
  .refine(
    (v) =>
      v.ageMin === undefined || v.ageMax === undefined || v.ageMin <= v.ageMax,
    { message: "Minimum age cannot exceed maximum age." }
  );

export const shortlistToggleSchema = z
  .object({
    targetProfileId: z.string().uuid("Invalid target profile ID."),
  })
  .strict();

export const sendInterestSchema = z
  .object({
    recipientProfileId: z.string().uuid("Invalid recipient profile ID."),
    message: z
      .string()
      .trim()
      .max(300, "Introductory message must be 300 characters or fewer.")
      .default(""),
    sourceProfileId: z.string().uuid().optional(),
  })
  .strict();

export const respondInterestSchema = z
  .object({
    action: z.enum(["accept", "decline", "withdraw"]),
  })
  .strict();

export const blockProfileSchema = z
  .object({
    targetProfileId: z.string().uuid("Invalid profile ID."),
    reasonCategory: z
      .enum([
        "not_interested",
        "uncomfortable_behavior",
        "suspected_fake",
        "harassment",
        "other",
      ])
      .default("other"),
  })
  .strict();

export const reportProfileSchema = z
  .object({
    reportedProfileId: z.string().uuid("Invalid profile ID."),
    category: z.enum([
      "fake_or_impersonation",
      "harassment_or_abuse",
      "financial_solicitation",
      "inappropriate_content",
      "underage_concern",
      "privacy_violation",
      "other",
    ]),
    description: z
      .string()
      .trim()
      .min(10, "Please describe the concern in at least 10 characters.")
      .max(1000),
  })
  .strict();

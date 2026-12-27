import { z } from "zod";
import { normalizeIndianPhone } from "@/lib/validation/auth";

export const profileBasicsSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(2, "Display name must be at least 2 characters.")
      .max(80),
    profileCreatedBy: z.enum([
      "self",
      "father",
      "mother",
      "son",
      "daughter",
      "brother",
      "sister",
      "spouse_partner",
      "relative",
      "friend",
      "guardian",
      "other",
    ]),
    gender: z.string().trim().max(40).default(""),
    seeking: z.string().trim().max(80).default(""),
    maritalStatus: z.enum([
      "never_married",
      "divorced",
      "widowed",
      "separated",
      "awaiting_divorce",
      "other",
      "prefer_not_to_say",
    ]),
    city: z.string().trim().min(2, "Enter your city.").max(80),
    state: z.string().trim().min(2, "Enter your state.").max(80),
    country: z.string().trim().min(2).max(80).default("India"),
    motherTongue: z.string().trim().max(60).default(""),
    religion: z.string().trim().max(60).default(""),
    community: z.string().trim().max(80).default(""),
    subCommunity: z.string().trim().max(80).default(""),
    educationLevel: z.string().trim().max(100).default(""),
    professionCategory: z.string().trim().max(100).default(""),
    heightCm: z
      .number()
      .int()
      .min(100, "Height must be between 100 cm and 250 cm.")
      .max(250, "Height must be between 100 cm and 250 cm.")
      .nullable()
      .optional(),
    profileSummary: z
      .string()
      .trim()
      .max(800, "Profile summary must be 800 characters or fewer.")
      .default(""),
  })
  .strict();

export const profilePrivateSchema = z
  .object({
    legalName: z.string().trim().min(2, "Legal name is required.").max(120),
    contactEmail: z
      .string()
      .trim()
      .email("Enter a valid private contact email.")
      .toLowerCase(),
    contactPhone: z
      .string()
      .trim()
      .refine(
        (v) => {
          const digits = v.replace(/\D/g, "");
          return (
            digits.length === 10 ||
            (digits.length === 12 && digits.startsWith("91"))
          );
        },
        { message: "Enter a valid 10-digit Indian mobile number." }
      )
      .transform((v) => normalizeIndianPhone(v)),
    exactAddress: z.string().trim().max(300).default(""),
    incomePrivate: z.string().trim().max(100).default(""),
    familyDetailsPrivate: z
      .object({
        fatherOccupation: z.string().trim().max(120).optional(),
        motherOccupation: z.string().trim().max(120).optional(),
        siblingsSummary: z.string().trim().max(200).optional(),
        familyValuesNote: z.string().trim().max(300).optional(),
      })
      .strict()
      .default({}),
  })
  .strict();

const stringList = z.array(z.string().trim().min(1).max(60)).max(20).default([]);

export const profilePreferencesSchema = z
  .object({
    ageMin: z.number().int().min(18).max(95).nullable().default(null),
    ageMax: z.number().int().min(18).max(95).nullable().default(null),
    preferredCountries: stringList.default(["India"]),
    preferredStates: stringList,
    preferredCities: stringList,
    maritalStatuses: z
      .array(
        z.enum([
          "never_married",
          "divorced",
          "widowed",
          "separated",
          "awaiting_divorce",
          "other",
          "prefer_not_to_say",
        ])
      )
      .max(7)
      .default([]),
    educationPreferences: stringList,
    professionPreferences: stringList,
    religionPreferences: stringList,
    communityPreferences: stringList,
    heightMinCm: z.number().int().min(100).max(250).nullable().default(null),
    heightMaxCm: z.number().int().min(100).max(250).nullable().default(null),
    relocationOpen: z.boolean().default(false),
    childrenPreference: z.string().trim().max(120).default(""),
    otherPreferences: z.string().trim().max(500).default(""),
  })
  .strict()
  .refine(
    (v) => v.ageMin === null || v.ageMax === null || v.ageMin <= v.ageMax,
    { message: "Minimum preferred age cannot exceed maximum preferred age." }
  )
  .refine(
    (v) =>
      v.heightMinCm === null ||
      v.heightMaxCm === null ||
      v.heightMinCm <= v.heightMaxCm,
    { message: "Minimum preferred height cannot exceed maximum height." }
  );

export const profileLifecycleSchema = z
  .object({
    action: z.enum(["publish", "pause", "hide", "resume"]),
  })
  .strict();

export const photoUpdateSchema = z
  .object({
    visibility: z
      .enum(["hidden", "blurred", "after_mutual_interest", "by_owner_approval"])
      .optional(),
    isPrimary: z.boolean().optional(),
  })
  .strict();

export const accountDeletionSchema = z
  .object({
    reason: z.string().trim().min(3, "Please share a short reason.").max(400),
    confirmDeletion: z.literal(true, {
      error: "Confirm you wish to schedule account deletion.",
    }),
  })
  .strict();

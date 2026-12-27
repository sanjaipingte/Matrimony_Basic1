import { z } from "zod";

export const CONSENT_VERSIONS = {
  terms: "1.0",
  privacy: "1.0",
  adultEligibility: "1.0",
  familyDelegation: "1.0",
} as const;

export function calculateAgeYears(
  dobIso: string,
  referenceDate: Date = new Date()
): number {
  const parts = dobIso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return -1;
  }
  const [year, month, day] = parts;
  const dob = new Date(Date.UTC(year, month - 1, day));
  if (
    dob.getUTCFullYear() !== year ||
    dob.getUTCMonth() !== month - 1 ||
    dob.getUTCDate() !== day
  ) {
    return -1;
  }

  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth();
  const refDay = referenceDate.getUTCDate();

  let age = refYear - year;
  if (refMonth < month - 1 || (refMonth === month - 1 && refDay < day)) {
    age -= 1;
  }
  return age;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  return `+${digits}`;
}

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name.").max(100),
    email: z.string().trim().email("Please enter a valid email address.").toLowerCase(),
    phone: z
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
        { message: "Please enter a valid 10-digit Indian mobile number." }
      ),
    dateOfBirth: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format for date of birth.")
      .refine((v) => calculateAgeYears(v) >= 18, {
        message: "SAANJH Matrimony is restricted to eligible adults (18+ years).",
      })
      .refine((v) => calculateAgeYears(v) <= 105, {
        message: "Please check your date of birth.",
      }),
    password: z
      .string()
      .min(10, "Password must be at least 10 characters long.")
      .max(128)
      .refine((v) => /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v), {
        message:
          "Password must include an uppercase letter, a lowercase letter, and a number.",
      }),
    onboardingMode: z.enum(["individual", "family_manager"]).default("individual"),
    adultConfirmed: z.literal(true, {
      error: "You must confirm adult eligibility (18+) to register.",
    }),
    acceptedTerms: z.literal(true, {
      error: "You must accept the Terms of Service to register.",
    }),
    acceptedPrivacy: z.literal(true, {
      error: "You must accept the Privacy Policy to register.",
    }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
    password: z.string().min(1, "Password is required.").max(128),
  })
  .strict();

export const sendOtpSchema = z
  .object({
    channel: z.enum(["email", "phone"]),
    purpose: z.enum([
      "verify_email",
      "verify_phone",
      "password_recovery",
      "admin_mfa",
    ]),
    target: z.string().trim().min(3).max(160).optional(),
  })
  .strict();

export const verifyOtpSchema = z
  .object({
    challengeId: z.string().uuid("Invalid verification challenge ID."),
    channel: z.enum(["email", "phone"]),
    purpose: z.enum([
      "verify_email",
      "verify_phone",
      "password_recovery",
      "admin_mfa",
    ]),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter the 6-digit verification code."),
  })
  .strict();

export const recoveryRequestSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
  })
  .strict();

export const recoveryResetSchema = z
  .object({
    email: z.string().trim().email("Enter a valid email address.").toLowerCase(),
    challengeId: z.string().uuid("Invalid recovery challenge ID."),
    code: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Enter the 6-digit recovery code."),
    newPassword: z
      .string()
      .min(10, "New password must be at least 10 characters long.")
      .max(128)
      .refine((v) => /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v), {
        message:
          "New password must include an uppercase letter, a lowercase letter, and a number.",
      }),
  })
  .strict();

export const onboardingSaveSchema = z
  .object({
    onboardingMode: z.enum(["individual", "family_manager"]),
    currentStep: z.number().int().min(1).max(4),
    adultEligibilityConfirmed: z.boolean(),
    privacyDefaultsAcknowledged: z.boolean(),
    markComplete: z.boolean().optional(),
    requestPublish: z.boolean().optional(),
    draftPayload: z
      .object({
        displayName: z.string().trim().max(80).default(""),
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
          .default("never_married"),
        city: z.string().trim().max(80).default(""),
        state: z.string().trim().max(80).default(""),
        country: z.string().trim().max(80).default("India"),
        seeking: z.string().trim().max(80).default(""),
        profileCreatedBy: z
          .enum([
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
          ])
          .default("self"),
        profileSummary: z.string().trim().max(600).default(""),
        photoVisibilityDefault: z.enum(["blurred", "hidden"]).default("blurred"),
        wantAssistedInfo: z.boolean().default(false),
      })
      .strict(),
  })
  .strict();

export const delegationPermissionsSchema = z
  .object({
    canEditBasicProfile: z.boolean().default(true),
    canManagePreferences: z.boolean().default(true),
    canUploadPhotos: z.boolean().default(false),
    canSendInterests: z.boolean().default(false),
    canApproveContactSharing: z.boolean().default(false),
  })
  .strict();

export const createDelegationSchema = z
  .object({
    initiatorMode: z.enum(["owner_invites_manager", "manager_requests_owner"]),
    counterpartyEmail: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .toLowerCase(),
    relationship: z
      .enum([
        "father",
        "mother",
        "son",
        "daughter",
        "brother",
        "sister",
        "grandparent",
        "uncle_aunt",
        "cousin",
        "guardian",
        "relative",
        "friend",
        "other",
      ])
      .default("father"),
    permissions: delegationPermissionsSchema.optional(),
    explicitContactConsentDelegation: z.boolean().default(false),
  })
  .strict();

export const updateDelegationSchema = z
  .object({
    action: z.enum(["approve", "update_permissions", "revoke", "decline"]),
    permissions: delegationPermissionsSchema.optional(),
    explicitContactConsentDelegation: z.boolean().default(false),
  })
  .strict();

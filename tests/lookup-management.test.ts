import { beforeEach, describe, expect, it } from "vitest";
import { grantStaffRoleInternal } from "@/services/admin/admin-service";
import {
  createFamilyDelegation,
  issueOtpChallenge,
  registerAccount,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import { searchDiscoverableProfiles } from "@/services/discovery/discovery-service";
import { SEED_LOOKUP_CATEGORIES } from "@/services/lookups/lookup-seed-data";
import {
  createAdminLookupValue,
  deleteAdminLookupValue,
  getLookupBundle,
  listAdminLookupValues,
  resetInMemoryLookupsForTests,
  updateAdminLookupValue,
} from "@/services/lookups/lookup-service";
import { resetDevStoreForTests } from "@/services/persistence/dev-store";
import { isPostgresConfigured } from "@/services/persistence/postgres-client";
import {
  changeProfileLifecycle,
  updateProfileBasics,
  updateProfilePreferences,
} from "@/services/profiles/profile-service";

async function createVerifiedMember(idx: number) {
  const { account } = registerAccount({
    fullName: `Lookup Member ${idx}`,
    email: `lookup.member.${idx}@example.com`,
    phone: `982307700${idx}`,
    dateOfBirth: "1993-04-12",
    password: "StrongPassword123",
    onboardingMode: "individual",
    adultConfirmed: true,
    acceptedTerms: true,
    acceptedPrivacy: true,
  });
  const otp = await issueOtpChallenge({
    userId: account.userId,
    rawInput: { channel: "email", purpose: "verify_email" },
  });
  verifyOtpChallenge({
    userId: account.userId,
    rawInput: {
      challengeId: otp.challengeId,
      channel: "email",
      purpose: "verify_email",
      code: otp.devPreviewCode!,
    },
  });
  return account;
}

describe("SAANJH Matrimony — Centralized Lookup Management & Search Integration", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
    resetInMemoryLookupsForTests();
  });

  it("populates all 42 Excel workbook categories + 8 discovered missing SAANJH categories with proper hierarchies", async () => {
    const bundle = await getLookupBundle({ includeInactive: false });
    expect(bundle.categories).toHaveLength(50);
    expect(SEED_LOOKUP_CATEGORIES).toHaveLength(50);

    // Spot-check all key hierarchical chains
    const countries = bundle.valuesByCategory["country"] ?? [];
    const india = countries.find((c) => c.lookupCode === "IN");
    expect(india?.displayValue).toBe("India");
    expect(countries.length).toBeGreaterThanOrEqual(190);

    const states = bundle.valuesByCategory["state_province"] ?? [];
    const maharashtra = states.find((s) => s.lookupCode === "IN-MH");
    expect(maharashtra?.parentLookupId).toBe(india?.id);

    const cities = bundle.valuesByCategory["city_town"] ?? [];
    const pune = cities.find((c) => c.displayValue === "Pune");
    expect(pune?.parentLookupId).toBe(maharashtra?.id);

    // Religion -> Community -> Sub-caste
    const hindu = (bundle.valuesByCategory["religion"] ?? []).find(
      (r) => r.lookupCode === "hindu"
    );
    const brahmin = (
      bundle.valuesByCategory["community_denomination"] ?? []
    ).find((c) => c.lookupCode === "brahmin");
    const deshastha = (bundle.valuesByCategory["caste_subcaste"] ?? []).find(
      (s) => s.lookupCode === "deshastha"
    );
    expect(brahmin?.parentLookupId).toBe(hindu?.id);
    expect(deshastha?.parentLookupId).toBe(brahmin?.id);

    // Astrology & Missing Lookups
    expect((bundle.valuesByCategory["nakshatra"] ?? []).length).toBe(28); // 27 + Don't know
    expect((bundle.valuesByCategory["rashi"] ?? []).length).toBe(13); // 12 + Don't know
    expect((bundle.valuesByCategory["height_cm"] ?? []).length).toBe(77); // 137..213 cm
    expect((bundle.valuesByCategory["seeking"] ?? []).length).toBeGreaterThan(3);
    expect((bundle.valuesByCategory["children_preference"] ?? []).length).toBeGreaterThan(4);
    expect((bundle.valuesByCategory["preference_wildcard"] ?? []).length).toBe(5);
  });

  it("enforces admin RBAC, duplicate prevention, system protection, reference protection, and deactivation", async () => {
    const admin = await createVerifiedMember(1);
    const regularMember = await createVerifiedMember(2);
    grantStaffRoleInternal(null, admin.userId, "super_admin");

    // Non-admin cannot manage lookups
    await expect(
      createAdminLookupValue(regularMember.userId, {
        categoryCode: "occupation",
        lookupCode: "marine_engineer",
        displayValue: "Marine Engineer",
        displayOrder: 50,
      })
    ).rejects.toThrow(/role|privileges|authorized/i);

    // System-controlled lookup cannot be edited or extended
    await expect(
      createAdminLookupValue(admin.userId, {
        categoryCode: "profile_status",
        lookupCode: "custom_status",
        displayValue: "Custom Status",
        displayOrder: 99,
      })
    ).rejects.toThrow(/System-controlled/i);

    // Super admin creates a new value cleanly
    const created = await createAdminLookupValue(admin.userId, {
      categoryCode: "occupation",
      lookupCode: "marine_engineer",
      displayValue: "Marine Engineer",
      displayOrder: 25,
    });
    expect(created.displayValue).toBe("Marine Engineer");

    // Duplicate code or case-insensitive display label is blocked
    await expect(
      createAdminLookupValue(admin.userId, {
        categoryCode: "occupation",
        lookupCode: "marine_engineer_2",
        displayValue: "marine engineer",
        displayOrder: 26,
      })
    ).rejects.toThrow(/already exists/i);

    // Edit label and display sequence
    const updated = await updateAdminLookupValue(admin.userId, created.id, {
      displayValue: "Marine & Naval Engineer",
      displayOrder: 5,
    });
    expect(updated.displayValue).toBe("Marine & Naval Engineer");
    expect(updated.displayOrder).toBe(5);

    // Save a member profile referencing this lookup value
    updateProfileBasics(regularMember.userId, {
      displayName: "Vikram",
      profileCreatedBy: "guardian",
      gender: "Man",
      seeking: "Bride",
      maritalStatus: "awaiting_divorce",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Marathi",
      religion: "Hindu",
      community: "Maratha",
      subCommunity: "No bar",
      educationLevel: "Master's",
      professionCategory: "Marine & Naval Engineer",
      heightCm: 175,
      profileSummary:
        "Thoughtful marine engineer based in Pune seeking a warm partner.",
    });

    // Admin usage tracking detects profile reference and BLOCKS deletion
    const adminList = await listAdminLookupValues(admin.userId, {
      categoryCode: "occupation",
      search: "Marine",
    });
    expect(adminList.values[0].profileUsageCount).toBe(1);

    await expect(
      deleteAdminLookupValue(admin.userId, created.id)
    ).rejects.toThrow(/currently used/i);

    // Deactivation works cleanly and hides from active member lookup bundle without losing profile data
    const deactivated = await updateAdminLookupValue(admin.userId, created.id, {
      isActive: false,
    });
    expect(deactivated.isActive).toBe(false);

    const activeBundle = await getLookupBundle({
      categories: ["occupation"],
      includeInactive: false,
    });
    expect(
      activeBundle.valuesByCategory["occupation"].some((v) => v.id === created.id)
    ).toBe(false);

    // Parent value with child dependencies cannot be deleted
    const bundle = await getLookupBundle({ categories: ["country"] });
    const india = bundle.valuesByCategory["country"].find(
      (c) => c.lookupCode === "IN"
    )!;
    await expect(
      deleteAdminLookupValue(admin.userId, india.id)
    ).rejects.toThrow(/child lookup dependencies/i);
  });

  it("supports widened workbook values, multi-select preferences, and lookup-backed search filtering with wildcards", async () => {
    const viewer = await createVerifiedMember(3);
    const candidate = await createVerifiedMember(4);

    updateProfileBasics(viewer.userId, {
      displayName: "Aditi",
      profileCreatedBy: "self",
      gender: "Woman",
      seeking: "Groom",
      maritalStatus: "never_married",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Marathi",
      religion: "Hindu",
      community: "Brahmin",
      subCommunity: "Deshastha",
      educationLevel: "Master's",
      professionCategory: "Architect",
      heightCm: 163,
      profileSummary:
        "Architect based in Pune seeking a grounded, respectful companion.",
    });
    changeProfileLifecycle(viewer.userId, { action: "publish" });

    updateProfileBasics(candidate.userId, {
      displayName: "Siddharth",
      profileCreatedBy: "son",
      gender: "Man",
      seeking: "Bride",
      maritalStatus: "awaiting_divorce",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      motherTongue: "Kannada",
      religion: "Hindu",
      community: "Lingayat",
      subCommunity: "No bar",
      educationLevel: "Doctorate",
      professionCategory: "Researcher",
      heightCm: 178,
      profileSummary:
        "Research scientist in Bengaluru who values calm family life and curiosity.",
    });
    changeProfileLifecycle(candidate.userId, { action: "publish" });

    // Multi-select preferences including widened maritalStatus & wildcards
    const savedPrefs = updateProfilePreferences(viewer.userId, {
      ageMin: 26,
      ageMax: 38,
      preferredCountries: ["India", "United States"],
      preferredStates: ["Maharashtra", "Karnataka"],
      preferredCities: ["Pune", "Bengaluru"],
      maritalStatuses: ["never_married", "awaiting_divorce"],
      educationPreferences: ["Master's", "Doctorate"],
      professionPreferences: ["No preference"],
      religionPreferences: ["Hindu"],
      communityPreferences: ["No bar"],
      heightMinCm: 168,
      heightMaxCm: 188,
      relocationOpen: true,
      childrenPreference: "Open to having children",
      otherPreferences: "Kindness and honesty.",
    });
    expect(savedPrefs.maritalStatuses).toContain("awaiting_divorce");

    // Family delegation with extended workbook relationship ("uncle_aunt")
    const del = createFamilyDelegation(viewer.userId, {
      initiatorMode: "owner_invites_manager",
      counterpartyEmail: "uncle.family@example.com",
      relationship: "uncle_aunt",
    });
    expect(del.relationship).toBe("uncle_aunt");

    // Search filters using lookup values + wildcards
    const matched = searchDiscoverableProfiles(viewer.userId, {
      country: "India",
      state: "Karnataka",
      city: "Bengaluru",
      maritalStatus: "awaiting_divorce",
      religion: "Hindu",
      community: "No bar",
      educationLevel: "Doctorate",
      professionCategory: "Researcher",
    });
    expect(matched.items).toHaveLength(1);
    expect(matched.items[0].profile.displayName).toBe("Siddharth");

    // Non-matching religion filters out cleanly
    const unmatched = searchDiscoverableProfiles(viewer.userId, {
      religion: "Sikh",
    });
    expect(unmatched.items).toHaveLength(0);
  });

  const runLivePg =
    process.env.SAANJH_ENABLE_PG_IN_TESTS === "true" && isPostgresConfigured();

  it.skipIf(!runLivePg)(
    "verifies live PostgreSQL saanjh_db lookup tables, 50 categories, 1,100 values, and admin CRUD round-trip",
    async () => {
      const bundle = await getLookupBundle({ includeInactive: true });
      expect(bundle.categories).toHaveLength(50);
      const totalValues = Object.values(bundle.valuesByCategory).reduce(
        (sum, arr) => sum + arr.length,
        0
      );
      expect(totalValues).toBeGreaterThanOrEqual(1100);

      const admin = await createVerifiedMember(9);
      grantStaffRoleInternal(null, admin.userId, "super_admin");
      const testCode = `qa_tmp_${Date.now().toString().slice(-6)}`;
      const created = await createAdminLookupValue(admin.userId, {
        categoryCode: "industry",
        lookupCode: testCode,
        displayValue: `QA Industry ${testCode}`,
        displayOrder: 999,
      });

      try {
        await expect(
          createAdminLookupValue(admin.userId, {
            categoryCode: "industry",
            lookupCode: testCode,
            displayValue: `QA Industry ${testCode}`,
            displayOrder: 999,
          })
        ).rejects.toThrow(/already exists/i);

        const toggled = await updateAdminLookupValue(admin.userId, created.id, {
          isActive: false,
        });
        expect(toggled.isActive).toBe(false);
      } finally {
        await deleteAdminLookupValue(admin.userId, created.id);
      }
    },
    30_000
  );
});

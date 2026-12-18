import sharp from "sharp";
import { beforeEach, describe, expect, it } from "vitest";
import {
  createFamilyDelegation,
  issueOtpChallenge,
  registerAccount,
  updateFamilyDelegation,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import { resetDevStoreForTests } from "@/services/persistence/dev-store";
import {
  createSignedPhotoUrl,
  resetTestPhotoBinaries,
} from "@/services/profiles/photo-storage";
import {
  authorizeAndFetchPrivatePhoto,
  changeProfileLifecycle,
  getEditableProfileBundle,
  getMemberLimitedProfileView,
  requestAccountDeletion,
  updateProfileBasics,
  updateProfilePhotoSettings,
  updateProfilePreferences,
  updateProfilePrivateDetails,
  uploadProfilePhoto,
} from "@/services/profiles/profile-service";

async function registerAndVerifyMember(params: {
  fullName: string;
  email: string;
  phone: string;
  dob?: string;
  mode?: "individual" | "family_manager";
}) {
  const { account } = registerAccount({
    fullName: params.fullName,
    email: params.email,
    phone: params.phone,
    dateOfBirth: params.dob ?? "1993-04-12",
    password: "SecurePassword123",
    onboardingMode: params.mode ?? "individual",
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
      code: otp.devPreviewCode,
    },
  });

  return account;
}

async function createSampleJpegBuffer(): Promise<Buffer> {
  return sharp({
    create: {
      width: 240,
      height: 320,
      channels: 3,
      background: { r: 85, g: 60, b: 55 },
    },
  })
    .jpeg()
    .toBuffer();
}

describe("SAANJH Matrimony — Phase 3 Profiles, Private Data Separation & Photo Security", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
    resetTestPhotoBinaries();
  });

  it("isolates profile_private from other members and visitors, and hides paused/hidden profiles", async () => {
    const memberA = await registerAndVerifyMember({
      fullName: "Aditi Kulkarni",
      email: "aditi.k@example.com",
      phone: "9823011111",
    });
    const memberB = await registerAndVerifyMember({
      fullName: "Siddharth Rao",
      email: "siddharth.r@example.com",
      phone: "9823022222",
    });

    const bundleA = getEditableProfileBundle(memberA.userId);
    const profileAId = bundleA.profile.id;

    // Populate searchable basics & private vault
    updateProfileBasics(memberA.userId, {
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
      community: "",
      subCommunity: "",
      educationLevel: "M.Arch",
      professionCategory: "Architecture",
      heightCm: 165,
      profileSummary:
        "Thoughtful architect in Pune looking for a warm, respectful life partner.",
    });

    updateProfilePrivateDetails(memberA.userId, {
      legalName: "Aditi Rajesh Kulkarni",
      contactEmail: "aditi.private.secret@example.com",
      contactPhone: "9823099999",
      exactAddress: "Flat 9, Kothrud, Pune 411038",
      incomePrivate: "24 LPA",
      familyDetailsPrivate: {
        fatherOccupation: "Retired Engineer",
      },
    });

    updateProfilePreferences(memberA.userId, {
      ageMin: 28,
      ageMax: 36,
      preferredCountries: ["India"],
      preferredStates: ["Maharashtra"],
      preferredCities: ["Pune", "Mumbai"],
      maritalStatuses: ["never_married", "divorced"],
      educationPreferences: [],
      professionPreferences: [],
      religionPreferences: [],
      communityPreferences: [],
      heightMinCm: 168,
      heightMaxCm: 190,
      relocationOpen: true,
      childrenPreference: "Open to discussing",
      otherPreferences: "Kindness and honesty.",
    });

    // 1. Anonymous visitor cannot read member profile
    expect(() => getMemberLimitedProfileView(null, profileAId)).toThrow(
      /Authentication required/i
    );

    // 2. While still in draft, Member B cannot view Member A's profile
    expect(() =>
      getMemberLimitedProfileView(memberB.userId, profileAId)
    ).toThrow(/not available/i);

    // 3. Member B can NEVER access Member A's editable bundle (which contains profile_private)
    expect(() =>
      getEditableProfileBundle(memberB.userId, profileAId)
    ).toThrow(/not authorized/i);

    // 4. Publish profile -> Member B sees ONLY limited fields + calculated age, NEVER private fields
    const published = changeProfileLifecycle(memberA.userId, {
      action: "publish",
    });
    expect(published.profileStatus).toBe("published");
    expect(published.discoverable).toBe(true);

    const limitedView = getMemberLimitedProfileView(memberB.userId, profileAId);
    expect(limitedView.displayName).toBe("Aditi");
    expect(limitedView.ageYears).toBeGreaterThanOrEqual(18);

    const serialized = JSON.stringify(limitedView);
    expect(serialized).not.toContain("aditi.private.secret@example.com");
    expect(serialized).not.toContain("9823099999");
    expect(serialized).not.toContain("Kothrud");
    expect(serialized).not.toContain("1993-04-12");
    expect(serialized).not.toContain("24 LPA");
    expect(serialized).not.toContain("Aditi Rajesh Kulkarni");

    // 5. Pause or hide immediately removes profile from discovery
    changeProfileLifecycle(memberA.userId, { action: "hide" });
    expect(() =>
      getMemberLimitedProfileView(memberB.userId, profileAId)
    ).toThrow(/not available/i);

    changeProfileLifecycle(memberA.userId, { action: "resume" });
    expect(
      getMemberLimitedProfileView(memberB.userId, profileAId).displayName
    ).toBe("Aditi");

    changeProfileLifecycle(memberA.userId, { action: "pause" });
    expect(() =>
      getMemberLimitedProfileView(memberB.userId, profileAId)
    ).toThrow(/not available/i);
  });

  it("validates uploads, generates private blurred previews, and blocks anonymous/expired/unauthorized photo downloads", async () => {
    const memberA = await registerAndVerifyMember({
      fullName: "Neha Joshi",
      email: "neha.j@example.com",
      phone: "9823033333",
    });
    const memberB = await registerAndVerifyMember({
      fullName: "Karan Patel",
      email: "karan.p@example.com",
      phone: "9823044444",
    });

    // Reject spoofed/corrupt file claiming image/jpeg
    await expect(
      uploadProfilePhoto({
        actorUserId: memberA.userId,
        buffer: Buffer.from("<svg><script>alert(1)</script></svg>"),
        mimeType: "image/jpeg",
      })
    ).rejects.toMatchObject({ code: "INVALID_IMAGE_FILE", statusCode: 400 });

    // Reject unsupported MIME type
    await expect(
      uploadProfilePhoto({
        actorUserId: memberA.userId,
        buffer: Buffer.from("<svg></svg>"),
        mimeType: "image/svg+xml",
      })
    ).rejects.toMatchObject({ code: "UNSUPPORTED_MEDIA_TYPE", statusCode: 400 });

    // Publish profile A and upload valid JPEG
    updateProfileBasics(memberA.userId, {
      displayName: "Neha",
      profileCreatedBy: "self",
      gender: "Woman",
      seeking: "Groom",
      maritalStatus: "never_married",
      city: "Pune",
      state: "Maharashtra",
      country: "India",
      motherTongue: "Marathi",
      religion: "",
      community: "",
      subCommunity: "",
      educationLevel: "MBA",
      professionCategory: "Finance",
      heightCm: 162,
      profileSummary:
        "Warm finance professional in Pune who enjoys books and quiet travel.",
    });
    changeProfileLifecycle(memberA.userId, { action: "publish" });

    const validJpeg = await createSampleJpegBuffer();
    const uploaded = await uploadProfilePhoto({
      actorUserId: memberA.userId,
      buffer: validJpeg,
      mimeType: "image/jpeg",
    });
    expect(uploaded.visibility).toBe("blurred");

    const nowMs = Date.UTC(2026, 11, 18, 12, 0, 0);
    const ownerOrigUrl = new URL(
      `http://localhost${createSignedPhotoUrl({
        photoId: uploaded.id,
        variant: "original",
        viewerUserId: memberA.userId,
        nowMs,
      }).url}`
    );

    // 1. Anonymous download fails even with signed params
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: uploaded.id,
        variant: "original",
        uid: ownerOrigUrl.searchParams.get("uid")!,
        exp: ownerOrigUrl.searchParams.get("exp")!,
        sig: ownerOrigUrl.searchParams.get("sig")!,
        authenticatedUserId: null,
        nowMs: nowMs + 1000,
      })
    ).toThrow(/Authentication required/i);

    // 2. Owner CAN fetch original within 60s TTL
    const ownerBinary = authorizeAndFetchPrivatePhoto({
      photoId: uploaded.id,
      variant: "original",
      uid: ownerOrigUrl.searchParams.get("uid")!,
      exp: ownerOrigUrl.searchParams.get("exp")!,
      sig: ownerOrigUrl.searchParams.get("sig")!,
      authenticatedUserId: memberA.userId,
      nowMs: nowMs + 1000,
    });
    expect(ownerBinary.buffer.byteLength).toBeGreaterThan(100);

    // 3. Expired signed URL fails
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: uploaded.id,
        variant: "original",
        uid: ownerOrigUrl.searchParams.get("uid")!,
        exp: ownerOrigUrl.searchParams.get("exp")!,
        sig: ownerOrigUrl.searchParams.get("sig")!,
        authenticatedUserId: memberA.userId,
        nowMs: nowMs + 65_000,
      })
    ).toThrow(/expired/i);

    // 4. Member B CAN fetch blurred preview while visibility='blurred', CANNOT fetch original
    const memberBBlurredUrl = new URL(
      `http://localhost${createSignedPhotoUrl({
        photoId: uploaded.id,
        variant: "blurred",
        viewerUserId: memberB.userId,
        nowMs,
      }).url}`
    );
    const blurredBinary = authorizeAndFetchPrivatePhoto({
      photoId: uploaded.id,
      variant: "blurred",
      uid: memberBBlurredUrl.searchParams.get("uid")!,
      exp: memberBBlurredUrl.searchParams.get("exp")!,
      sig: memberBBlurredUrl.searchParams.get("sig")!,
      authenticatedUserId: memberB.userId,
      nowMs: nowMs + 1000,
    });
    expect(blurredBinary.buffer.byteLength).toBeGreaterThan(50);

    // Member B attempting to tamper variant from blurred -> original fails signature
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: uploaded.id,
        variant: "original",
        uid: memberBBlurredUrl.searchParams.get("uid")!,
        exp: memberBBlurredUrl.searchParams.get("exp")!,
        sig: memberBBlurredUrl.searchParams.get("sig")!,
        authenticatedUserId: memberB.userId,
        nowMs: nowMs + 1000,
      })
    ).toThrow(/Invalid signed photo URL/i);

    // Even with a valid signed URL for original, server enforces ORIGINAL_PHOTO_FORBIDDEN for Member B
    const memberBOrigUrl = new URL(
      `http://localhost${createSignedPhotoUrl({
        photoId: uploaded.id,
        variant: "original",
        viewerUserId: memberB.userId,
        nowMs,
      }).url}`
    );
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: uploaded.id,
        variant: "original",
        uid: memberBOrigUrl.searchParams.get("uid")!,
        exp: memberBOrigUrl.searchParams.get("exp")!,
        sig: memberBOrigUrl.searchParams.get("sig")!,
        authenticatedUserId: memberB.userId,
        nowMs: nowMs + 1000,
      })
    ).toThrow(/explicit member privacy authorization/i);

    // 5. Setting photo visibility to 'hidden' blocks Member B from even blurred preview
    updateProfilePhotoSettings(memberA.userId, uploaded.id, {
      visibility: "hidden",
    });
    expect(() =>
      authorizeAndFetchPrivatePhoto({
        photoId: uploaded.id,
        variant: "blurred",
        uid: memberBBlurredUrl.searchParams.get("uid")!,
        exp: memberBBlurredUrl.searchParams.get("exp")!,
        sig: memberBBlurredUrl.searchParams.get("sig")!,
        authenticatedUserId: memberB.userId,
        nowMs: nowMs + 2000,
      })
    ).toThrow(/hidden/i);
  });

  it("restricts family manager from private vault and revokes all access upon deletion request", async () => {
    const owner = await registerAndVerifyMember({
      fullName: "Vikram Deshpande",
      email: "vikram.d@example.com",
      phone: "9823055555",
    });
    const mother = await registerAndVerifyMember({
      fullName: "Sunita Deshpande",
      email: "sunita.d@example.com",
      phone: "9823066666",
      dob: "1966-03-02",
      mode: "family_manager",
    });

    const ownerBundle = getEditableProfileBundle(owner.userId);
    const profileId = ownerBundle.profile.id;

    // Owner invites mother with edit-basics permission
    const delegation = createFamilyDelegation(owner.userId, {
      initiatorMode: "owner_invites_manager",
      counterpartyEmail: "sunita.d@example.com",
      relationship: "mother",
      permissions: {
        canEditBasicProfile: true,
        canManagePreferences: true,
        canUploadPhotos: false,
        canSendInterests: false,
        canApproveContactSharing: false,
      },
    });
    expect(delegation.status).toBe("active");

    // Mother can fetch managed profile bundle, but privateDetails is strictly null
    const managerView = getEditableProfileBundle(mother.userId, profileId);
    expect(managerView.accessRole).toBe("family_manager");
    expect(managerView.privateDetails).toBeNull();

    // Mother CANNOT edit private vault
    expect(() =>
      updateProfilePrivateDetails(
        mother.userId,
        {
          legalName: "Attempted Override",
          contactEmail: "override@example.com",
          contactPhone: "9823077777",
          exactAddress: "",
          incomePrivate: "",
          familyDetailsPrivate: {},
        },
        profileId
      )
    ).toThrow(/Only the adult profile owner/i);

    // Mother CAN edit searchable basics while delegated
    const updatedBasics = updateProfileBasics(
      mother.userId,
      {
        displayName: "Vikram",
        profileCreatedBy: "mother",
        gender: "Man",
        seeking: "Bride",
        maritalStatus: "never_married",
        city: "Pune",
        state: "Maharashtra",
        country: "India",
        motherTongue: "Marathi",
        religion: "",
        community: "",
        subCommunity: "",
        educationLevel: "B.Tech",
        professionCategory: "Software",
        heightCm: 176,
        profileSummary:
          "Calm, grounded software engineer in Pune looking for a compatible partner.",
      },
      profileId
    );
    expect(updatedBasics.city).toBe("Pune");

    // Account deletion hides profile immediately, schedules 30-day retention, and revokes delegations
    const deletion = requestAccountDeletion(owner.userId, {
      reason: "Found a match off-platform",
      confirmDeletion: true,
    });
    expect(deletion.status).toBe("scheduled");
    expect(deletion.retentionDays).toBe(30);

    // Mother immediately loses access after deletion revokes delegations
    expect(() =>
      getEditableProfileBundle(mother.userId, profileId)
    ).toThrow(/not authorized/i);

    // Explicit revocation path also verified on a fresh delegation
    expect(() =>
      updateFamilyDelegation(owner.userId, delegation.id, {
        action: "approve",
      })
    ).toThrow(/Revoked delegations cannot be reactivated/i);
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import {
  issueOtpChallenge,
  registerAccount,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import { resetDevStoreForTests } from "@/services/persistence/dev-store";
import {
  changeProfileLifecycle,
  getEditableProfileBundle,
  getMemberLimitedProfileView,
  updateProfileBasics,
  updateProfilePreferences,
  updateProfilePrivateDetails,
} from "@/services/profiles/profile-service";
import {
  INTEREST_RULES,
  blockProfile,
  getPreferenceRecommendations,
  listMemberInterests,
  listSafeNotifications,
  listShortlistedProfiles,
  markNotificationRead,
  respondToInterest,
  searchDiscoverableProfiles,
  sendInterest,
  submitSafetyReport,
  toggleShortlist,
} from "@/services/discovery/discovery-service";

async function createPublishedMember(params: {
  fullName: string;
  displayName: string;
  email: string;
  phone: string;
  dob: string;
  city: string;
  state: string;
  maritalStatus?: "never_married" | "divorced" | "widowed";
  publish?: boolean;
}) {
  const { account } = registerAccount({
    fullName: params.fullName,
    email: params.email,
    phone: params.phone,
    dateOfBirth: params.dob,
    password: "SecurePassword123",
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
      code: otp.devPreviewCode,
    },
  });

  updateProfileBasics(account.userId, {
    displayName: params.displayName,
    profileCreatedBy: "self",
    gender: "Adult",
    seeking: "Partner",
    maritalStatus: params.maritalStatus ?? "never_married",
    city: params.city,
    state: params.state,
    country: "India",
    motherTongue: "Marathi",
    religion: "",
    community: "",
    subCommunity: "",
    educationLevel: "Postgraduate",
    professionCategory: "Engineering",
    heightCm: 170,
    profileSummary: `Thoughtful professional living in ${params.city}, looking for a genuine companionship.`,
  });

  updateProfilePrivateDetails(account.userId, {
    legalName: params.fullName,
    contactEmail: `secret.${params.email}`,
    contactPhone: params.phone,
    exactAddress: `Private Flat 42, ${params.city}`,
    incomePrivate: "Confidential",
    familyDetailsPrivate: {},
  });

  if (params.publish !== false) {
    changeProfileLifecycle(account.userId, { action: "publish" });
  }

  const bundle = getEditableProfileBundle(account.userId);
  return { userId: account.userId, profileId: bundle.profile.id };
}

describe("SAANJH Matrimony — Phase 4 Discovery, Interests, Block & Report", () => {
  beforeEach(() => {
    resetDevStoreForTests();
    resetRateLimiterForTests();
  });

  it("filters discoverable profiles, excludes hidden/draft profiles, and ranks preference recommendations", async () => {
    const alice = await createPublishedMember({
      fullName: "Alice Deshmukh",
      displayName: "Alice",
      email: "alice@example.com",
      phone: "9823010001",
      dob: "1994-03-10",
      city: "Pune",
      state: "Maharashtra",
    });

    const bobPune = await createPublishedMember({
      fullName: "Bob Joshi",
      displayName: "Bob",
      email: "bob@example.com",
      phone: "9823010002",
      dob: "1992-06-15",
      city: "Pune",
      state: "Maharashtra",
      maritalStatus: "never_married",
    });

    await createPublishedMember({
      fullName: "Chetan Nair",
      displayName: "Chetan",
      email: "chetan@example.com",
      phone: "9823010003",
      dob: "1986-01-20",
      city: "Bengaluru",
      state: "Karnataka",
      maritalStatus: "divorced",
    });

    // Draft (unpublished) profile must NOT appear
    await createPublishedMember({
      fullName: "Deepak Hidden",
      displayName: "Deepak",
      email: "deepak@example.com",
      phone: "9823010004",
      dob: "1993-02-11",
      city: "Pune",
      state: "Maharashtra",
      publish: false,
    });

    // Search all for Alice -> only Bob & Chetan (excludes self and unpublished Deepak)
    const allSearch = searchDiscoverableProfiles(alice.userId, {});
    expect(allSearch.pagination.total).toBe(2);
    expect(allSearch.items.map((i) => i.profile.displayName).sort()).toEqual([
      "Bob",
      "Chetan",
    ]);

    // Filter by city = Pune -> only Bob
    const puneOnly = searchDiscoverableProfiles(alice.userId, { city: "Pune" });
    expect(puneOnly.items).toHaveLength(1);
    expect(puneOnly.items[0].profile.id).toBe(bobPune.profileId);

    // Filter by maritalStatus = divorced -> only Chetan
    const divorcedOnly = searchDiscoverableProfiles(alice.userId, {
      maritalStatus: "divorced",
    });
    expect(divorcedOnly.items).toHaveLength(1);
    expect(divorcedOnly.items[0].profile.displayName).toBe("Chetan");

    // Set Alice's preferences to Pune + never_married -> Bob ranks #1
    updateProfilePreferences(alice.userId, {
      ageMin: 28,
      ageMax: 36,
      preferredCountries: ["India"],
      preferredStates: ["Maharashtra"],
      preferredCities: ["Pune"],
      maritalStatuses: ["never_married"],
      educationPreferences: [],
      professionPreferences: [],
      religionPreferences: [],
      communityPreferences: [],
      heightMinCm: null,
      heightMaxCm: null,
      relocationOpen: false,
      childrenPreference: "",
      otherPreferences: "",
    });

    const recs = getPreferenceRecommendations(alice.userId, 5);
    expect(recs[0].profile.id).toBe(bobPune.profileId);
    expect(recs[0].score).toBeGreaterThan(recs[1].score);

    // Shortlist toggle
    const added = toggleShortlist(alice.userId, {
      targetProfileId: bobPune.profileId,
    });
    expect(added.shortlisted).toBe(true);
    expect(listShortlistedProfiles(alice.userId)).toHaveLength(1);

    const removed = toggleShortlist(alice.userId, {
      targetProfileId: bobPune.profileId,
    });
    expect(removed.shortlisted).toBe(false);
    expect(listShortlistedProfiles(alice.userId)).toHaveLength(0);
  });

  it("manages interest lifecycle, enforces expiry, emits safe notifications, and NEVER leaks contact details on acceptance", async () => {
    const startMs = Date.UTC(2026, 11, 18, 9, 0, 0);
    const alice = await createPublishedMember({
      fullName: "Alice Deshmukh",
      displayName: "Alice",
      email: "alice2@example.com",
      phone: "9823020001",
      dob: "1994-03-10",
      city: "Pune",
      state: "Maharashtra",
    });
    const bob = await createPublishedMember({
      fullName: "Bob Joshi",
      displayName: "Bob",
      email: "bob2@example.com",
      phone: "9823020002",
      dob: "1992-06-15",
      city: "Pune",
      state: "Maharashtra",
    });
    const charlie = await createPublishedMember({
      fullName: "Charlie Mehta",
      displayName: "Charlie",
      email: "charlie2@example.com",
      phone: "9823020003",
      dob: "1991-09-09",
      city: "Mumbai",
      state: "Maharashtra",
    });

    // Alice sends interest to Bob
    const interest = sendInterest(
      alice.userId,
      {
        recipientProfileId: bob.profileId,
        message: "Would be glad to connect.",
      },
      "127.0.0.1",
      startMs
    );
    expect(interest.status).toBe("pending");

    // Bob receives a privacy-safe notification (zero private phone/email/address)
    const bobNotifs = listSafeNotifications(bob.userId);
    expect(bobNotifs).toHaveLength(1);
    const notifSerialized = JSON.stringify(bobNotifs);
    expect(notifSerialized).not.toContain("9823020001");
    expect(notifSerialized).not.toContain("secret.alice2@example.com");
    expect(notifSerialized).not.toContain("Private Flat 42");

    markNotificationRead(bob.userId, bobNotifs[0].id);
    expect(listSafeNotifications(bob.userId)[0].status).toBe("read");

    // Bob accepts interest -> status becomes 'accepted' AND zero contact details are disclosed
    const accepted = respondToInterest(
      bob.userId,
      interest.id,
      { action: "accept" },
      "127.0.0.1",
      startMs + 60_000
    );
    expect(accepted.interest.status).toBe("accepted");
    expect(accepted.contactDisclosureNotice).toMatch(/NOT consent to share/i);

    const aliceInbox = listMemberInterests(alice.userId, undefined, startMs + 60_000);
    expect(aliceInbox.mutual).toHaveLength(1);
    const inboxText = JSON.stringify(aliceInbox);
    expect(inboxText).not.toContain("9823020002");
    expect(inboxText).not.toContain("secret.bob2@example.com");
    expect(inboxText).not.toContain("Private Flat 42");

    // Interest expiry: Alice sends to Charlie, then 31 days pass -> cannot be accepted!
    const expiring = sendInterest(
      alice.userId,
      { recipientProfileId: charlie.profileId, message: "Hello" },
      "127.0.0.1",
      startMs
    );
    const afterExpiry =
      startMs + (INTEREST_RULES.expiryDays + 1) * 24 * 60 * 60 * 1000;
    expect(() =>
      respondToInterest(
        charlie.userId,
        expiring.id,
        { action: "accept" },
        "127.0.0.1",
        afterExpiry
      )
    ).toThrow(/expired/i);
  });

  it("enforces bi-directional blocks across discovery, profile view, and interests, and logs moderation reports", async () => {
    const alice = await createPublishedMember({
      fullName: "Alice Kulkarni",
      displayName: "Alice",
      email: "alice3@example.com",
      phone: "9823030001",
      dob: "1994-03-10",
      city: "Pune",
      state: "Maharashtra",
    });
    const bob = await createPublishedMember({
      fullName: "Bob Verma",
      displayName: "Bob",
      email: "bob3@example.com",
      phone: "9823030002",
      dob: "1992-06-15",
      city: "Pune",
      state: "Maharashtra",
    });

    // Alice shortlists Bob first
    toggleShortlist(alice.userId, { targetProfileId: bob.profileId });
    expect(listShortlistedProfiles(alice.userId)).toHaveLength(1);

    // Alice submits a safety report on Bob
    const report = submitSafetyReport(alice.userId, {
      reportedProfileId: bob.profileId,
      category: "financial_solicitation",
      description: "Asked for an unexpected money transfer during introduction.",
    });
    expect(report.status).toBe("open");

    // Alice blocks Bob -> removes shortlist and prevents ALL viewing & interaction in BOTH directions
    blockProfile(alice.userId, {
      targetProfileId: bob.profileId,
      reasonCategory: "harassment",
    });

    expect(listShortlistedProfiles(alice.userId)).toHaveLength(0);
    expect(searchDiscoverableProfiles(alice.userId, {}).items).toHaveLength(0);
    expect(searchDiscoverableProfiles(bob.userId, {}).items).toHaveLength(0);

    // Direct limited profile viewing blocked in both directions
    expect(() =>
      getMemberLimitedProfileView(bob.userId, alice.profileId)
    ).toThrow(/not available/i);
    expect(() =>
      getMemberLimitedProfileView(alice.userId, bob.profileId)
    ).toThrow(/not available/i);

    // Sending interests blocked in both directions
    expect(() =>
      sendInterest(bob.userId, {
        recipientProfileId: alice.profileId,
        message: "Hi",
      })
    ).toThrow(/block exists/i);
    expect(() =>
      sendInterest(alice.userId, {
        recipientProfileId: bob.profileId,
        message: "Hi",
      })
    ).toThrow(/block exists/i);
  });
});

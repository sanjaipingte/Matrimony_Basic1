import sharp from "sharp";
import { afterAll, describe, expect, it } from "vitest";
import {
  addMatchmakerCaseNote,
  adminUpdateCommercialPlan,
  assignMatchmakerCase,
  createSupportTicket,
  grantStaffRoleInternal,
  issueAdminMfaOtp,
  listScopedMatchmakerCases,
  publishConsentedTestimonial,
  resolveModerationReport,
  updateSupportTicket,
  upsertCmsPage,
  verifyAdminMfaStepUp,
} from "@/services/admin/admin-service";
import {
  createFamilyDelegation,
  issueOtpChallenge,
  loginAccount,
  registerAccount,
  saveOnboardingProgress,
  updateFamilyDelegation,
  verifyOtpChallenge,
} from "@/services/auth/auth-service";
import { resetRateLimiterForTests } from "@/services/auth/rate-limiter";
import { createServerSession } from "@/services/auth/session";
import {
  computeGatewayWebhookSignature,
  createCheckoutOrder,
  getEffectiveEntitlements,
  processPaymentWebhook,
} from "@/services/commerce/commerce-service";
import {
  decideContactShareRequest,
  getReleasedContactFields,
  managePhotoRevealConsent,
  requestContactShare,
} from "@/services/consent/consent-service";
import {
  blockProfile,
  markNotificationRead,
  respondToInterest,
  sendInterest,
  submitSafetyReport,
  toggleShortlist,
  unblockProfile,
} from "@/services/discovery/discovery-service";
import { updateNotificationPreferences } from "@/services/notifications/notification-dispatcher";
import {
  ensureStoreHydrated,
  flushStoreToPostgres,
  forceInvalidateMemoryCacheForTests,
  getStore,
} from "@/services/persistence/dev-store";
import {
  checkPostgresHealth,
  closePostgresPool,
  getPostgresConnectionString,
  queryPostgres,
} from "@/services/persistence/postgres-client";
import {
  changeProfileLifecycle,
  getEditableProfileBundle,
  removeProfilePhoto,
  requestAccountDeletion,
  updateProfileBasics,
  updateProfilePhotoSettings,
  updateProfilePreferences,
  updateProfilePrivateDetails,
  uploadProfilePhoto,
} from "@/services/profiles/profile-service";

const runLivePg =
  process.env.SAANJH_ENABLE_PG_IN_TESTS === "true" &&
  Boolean(getPostgresConnectionString());

describe("PostgreSQL Persistence Integration & Full E2E DB QA (saanjh_db)", () => {
  afterAll(async () => {
    await closePostgresPool();
  });

  it("builds a valid PostgreSQL connection string from PG* variables when DATABASE_URL is absent", () => {
    const prevUrl = process.env.DATABASE_URL;
    const prevHost = process.env.PGHOST;
    const prevPort = process.env.PGPORT;
    const prevDb = process.env.PGDATABASE;
    const prevUser = process.env.PGUSER;
    const prevPass = process.env.PGPASSWORD;

    try {
      delete process.env.DATABASE_URL;
      process.env.PGHOST = "localhost";
      process.env.PGPORT = "5432";
      process.env.PGDATABASE = "saanjh_db";
      process.env.PGUSER = "postgres";
      process.env.PGPASSWORD = "secret";

      expect(getPostgresConnectionString()).toBe(
        "postgresql://postgres:secret@localhost:5432/saanjh_db"
      );
    } finally {
      if (prevUrl !== undefined) process.env.DATABASE_URL = prevUrl;
      else delete process.env.DATABASE_URL;
      if (prevHost !== undefined) process.env.PGHOST = prevHost;
      else delete process.env.PGHOST;
      if (prevPort !== undefined) process.env.PGPORT = prevPort;
      else delete process.env.PGPORT;
      if (prevDb !== undefined) process.env.PGDATABASE = prevDb;
      else delete process.env.PGDATABASE;
      if (prevUser !== undefined) process.env.PGUSER = prevUser;
      else delete process.env.PGUSER;
      if (prevPass !== undefined) process.env.PGPASSWORD = prevPass;
      else delete process.env.PGPASSWORD;
    }
  });

  it.skipIf(!runLivePg)(
    "verifies end-to-end persistence, unique constraints, revocations, webhook idempotency, and cache-reset re-hydration across ALL 26 PostgreSQL tables",
    async () => {
      resetRateLimiterForTests();

      // 1. Health & baseline plans check
      const health = await checkPostgresHealth();
      expect(health.configured).toBe(true);
      expect(health.connected).toBe(true);
      expect(health.database).toBe("saanjh_db");
      expect(health.publicTableCount).toBeGreaterThanOrEqual(26);

      // Snapshot original plans so we restore exact user prices in finally
      const origPlansRes = await queryPostgres<{
        plan_code: string;
        price_paise: string;
        plan_name: string;
      }>(`SELECT plan_code, price_paise, plan_name FROM public.plans`);
      const origPremiumPrice = Number(
        origPlansRes.rows.find((r) => r.plan_code === "PREMIUM_3M")?.price_paise ??
          199900
      );

      const hydratedBefore = await ensureStoreHydrated();
      expect(hydratedBefore.plans.BASIC).toBeDefined();
      expect(hydratedBefore.plans.PREMIUM_3M).toBeDefined();
      expect(hydratedBefore.plans.ELITE_3M).toBeDefined();

      const suffix = `${Date.now()}`;
      const createdUserIds: string[] = [];
      const createdProfileIds: string[] = [];
      const createdCmsSlugs: string[] = [];
      let createdWebhookEventId: string | null = null;
      let createdTestimonialId: string | null = null;

      async function makeMember(
        tag: string,
        mode: "individual" | "family_manager" = "individual"
      ) {
        const email = `qa-${tag}-${suffix}@example.com`;
        const phone = `98230${String(Math.floor(10000 + Math.random() * 89999))}`;
        const { account } = registerAccount({
          fullName: `QA ${tag} User`,
          email,
          phone,
          dateOfBirth: "1992-06-15",
          password: "QaStrongPassword123",
          onboardingMode: mode,
          adultConfirmed: true,
          acceptedTerms: true,
          acceptedPrivacy: true,
        });
        createdUserIds.push(account.userId);
        expect(account.adapterMode).toBe("postgresql");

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

        let profileId = "";
        if (mode === "individual") {
          saveOnboardingProgress(account.userId, {
            onboardingMode: "individual",
            currentStep: 4,
            adultEligibilityConfirmed: true,
            privacyDefaultsAcknowledged: true,
            markComplete: true,
            draftPayload: {
              displayName: `QA${tag}`,
              maritalStatus: "never_married",
              city: "Pune",
              state: "Maharashtra",
              country: "India",
              seeking: "Partner",
              profileCreatedBy: "self",
              profileSummary:
                "Thoughtful, grounded adult seeking respectful companionship.",
              photoVisibilityDefault: "blurred",
              wantAssistedInfo: false,
            },
          });

          updateProfileBasics(account.userId, {
            displayName: `QA${tag}`,
            profileCreatedBy: "self",
            gender: "Adult",
            seeking: "Partner",
            maritalStatus: "never_married",
            city: "Pune",
            state: "Maharashtra",
            country: "India",
            motherTongue: "Marathi",
            religion: "",
            community: "",
            subCommunity: "",
            educationLevel: "Postgraduate",
            professionCategory: "Engineering",
            heightCm: 172,
            profileSummary:
              "Thoughtful, grounded adult in Pune seeking respectful companionship.",
          });

          updateProfilePrivateDetails(account.userId, {
            legalName: `QA ${tag} Legal Name`,
            contactEmail: `private-${email}`,
            contactPhone: phone,
            exactAddress: "12 Baner Road, Pune",
            incomePrivate: "Confidential",
            familyDetailsPrivate: { fatherOccupation: "Engineer" },
          });

          updateProfilePreferences(account.userId, {
            ageMin: 25,
            ageMax: 38,
            preferredCountries: ["India"],
            preferredStates: ["Maharashtra"],
            preferredCities: ["Pune", "Mumbai"],
            maritalStatuses: ["never_married"],
            educationPreferences: ["Postgraduate"],
            professionPreferences: ["Engineering"],
            religionPreferences: [],
            communityPreferences: [],
            heightMinCm: 155,
            heightMaxCm: 188,
            relocationOpen: true,
            childrenPreference: "Open",
            otherPreferences: "Kind and privacy-respecting.",
          });

          changeProfileLifecycle(account.userId, { action: "publish" });
          const bundle = getEditableProfileBundle(account.userId);
          profileId = bundle.profile.id;
          createdProfileIds.push(profileId);
        }

        return { userId: account.userId, profileId, email };
      }

      try {
        // 2. Create test members, family manager, and staff
        const memberA = await makeMember("MemberA");
        const memberB = await makeMember("MemberB");
        const memberC = await makeMember("MemberC");
        const manager = await makeMember("FamilyMgr", "family_manager");
        const admin = await makeMember("Admin");
        const matchmaker = await makeMember("Matchmaker");
        const support = await makeMember("Support");

        grantStaffRoleInternal(null, admin.userId, "super_admin");
        grantStaffRoleInternal(admin.userId, matchmaker.userId, "matchmaker");
        grantStaffRoleInternal(admin.userId, support.userId, "support_agent");

        await flushStoreToPostgres();

        // 3. Profile Photos (upload -> update visibility -> remove second photo)
        const testJpeg = await sharp({
          create: {
            width: 120,
            height: 120,
            channels: 3,
            background: { r: 85, g: 60, b: 55 },
          },
        })
          .jpeg()
          .toBuffer();

        const photo1 = await uploadProfilePhoto({
          actorUserId: memberA.userId,
          buffer: testJpeg,
          mimeType: "image/jpeg",
          visibility: "blurred",
        });
        const photo2 = await uploadProfilePhoto({
          actorUserId: memberA.userId,
          buffer: testJpeg,
          mimeType: "image/jpeg",
          visibility: "hidden",
        });
        updateProfilePhotoSettings(memberA.userId, photo1.id, {
          visibility: "by_owner_approval",
        });
        removeProfilePhoto(memberA.userId, photo2.id);
        await flushStoreToPostgres();

        // 4. Family Delegation: Invite -> Approve -> Revoke -> RE-INVITE same manager (tests UNIQUE constraint fix!)
        const del1 = createFamilyDelegation(memberA.userId, {
          initiatorMode: "owner_invites_manager",
          counterpartyEmail: manager.email,
          relationship: "brother",
          permissions: {
            canEditBasicProfile: true,
            canManagePreferences: true,
            canUploadPhotos: false,
            canSendInterests: false,
            canApproveContactSharing: false,
          },
        });
        updateFamilyDelegation(memberA.userId, del1.id, { action: "approve" });
        await flushStoreToPostgres();

        updateFamilyDelegation(memberA.userId, del1.id, { action: "revoke" });
        await flushStoreToPostgres();

        const del2 = createFamilyDelegation(memberA.userId, {
          initiatorMode: "owner_invites_manager",
          counterpartyEmail: manager.email,
          relationship: "brother",
          permissions: {
            canEditBasicProfile: true,
            canManagePreferences: false,
            canUploadPhotos: false,
            canSendInterests: false,
            canApproveContactSharing: false,
          },
        });
        updateFamilyDelegation(memberA.userId, del2.id, { action: "approve" });
        await flushStoreToPostgres();

        // 5. Shortlist + Interests: Send -> Withdraw -> RE-SEND same recipient -> Accept (tests UNIQUE constraint fix!)
        toggleShortlist(memberA.userId, { targetProfileId: memberB.profileId });

        const int1 = sendInterest(memberA.userId, {
          recipientProfileId: memberB.profileId,
          message: "Initial hello",
        });
        await flushStoreToPostgres();

        respondToInterest(memberA.userId, int1.id, { action: "withdraw" });
        await flushStoreToPostgres();

        const int2 = sendInterest(memberA.userId, {
          recipientProfileId: memberB.profileId,
          message: "Warm follow-up hello",
        });
        respondToInterest(memberB.userId, int2.id, { action: "accept" });
        await flushStoreToPostgres();

        // 6. Safety: Block -> Unblock -> RE-BLOCK -> Unblock (tests delete-before-insert UNIQUE fix!) + Report
        blockProfile(memberA.userId, {
          targetProfileId: memberC.profileId,
          reasonCategory: "not_interested",
        });
        await flushStoreToPostgres();

        unblockProfile(memberA.userId, memberC.profileId);
        await flushStoreToPostgres();

        blockProfile(memberA.userId, {
          targetProfileId: memberC.profileId,
          reasonCategory: "other",
        });
        await flushStoreToPostgres();

        const report = submitSafetyReport(memberA.userId, {
          reportedProfileId: memberC.profileId,
          category: "harassment_or_abuse",
          description: "QA test moderation report entry.",
        });
        resolveModerationReport(admin.userId, report.id, {
          status: "resolved",
          resolutionNote: "QA verification complete.",
        });
        await flushStoreToPostgres();

        // 7. Mutual Contact Sharing & Photo Reveal Consent
        const csr = requestContactShare(memberA.userId, {
          recipientProfileId: memberB.profileId,
          requestedFields: ["contact_email", "contact_phone"],
        });
        decideContactShareRequest(memberB.userId, csr.id, {
          action: "approve",
          approvedFields: ["contact_email"],
        });
        const released = getReleasedContactFields(memberA.userId, csr.id);
        expect(released.releasedFields.contact_email).toBeDefined();
        expect(released.releasedFields.contact_phone).toBeUndefined();

        managePhotoRevealConsent(memberA.userId, {
          viewerProfileId: memberB.profileId,
          action: "grant",
        });
        await flushStoreToPostgres();

        // 8. Commerce: Order -> Signed Capture Webhook -> Cache Wipe -> Replay Duplicate Webhook!
        const { order } = createCheckoutOrder(memberA.userId, {
          planCode: "ELITE_3M",
        });
        createdWebhookEventId = `evt_qa_pg_${suffix}`;
        const webhookBody = JSON.stringify({
          provider: "razorpay",
          eventId: createdWebhookEventId,
          eventType: "payment.captured",
          gatewayOrderId: order.gatewayOrderId,
          gatewayPaymentId: `pay_qa_pg_${suffix}`,
          amountPaise: order.totalPaise,
        });
        const webhookSig = computeGatewayWebhookSignature(webhookBody);
        const capRes = processPaymentWebhook({
          rawBody: webhookBody,
          signatureHeader: webhookSig,
        });
        expect(capRes.subscriptionActivated).toBe(true);
        expect(capRes.duplicate).toBe(false);
        await flushStoreToPostgres();

        // CRITICAL QA CHECK: Wipe memory, re-hydrate from PostgreSQL, and replay SAME webhook
        forceInvalidateMemoryCacheForTests();
        await ensureStoreHydrated();
        const replayRes = processPaymentWebhook({
          rawBody: webhookBody,
          signatureHeader: webhookSig,
        });
        expect(replayRes.duplicate).toBe(true);
        expect(getEffectiveEntitlements(memberA.userId).planCode).toBe("ELITE_3M");

        // 9. Admin MFA, Matchmaker Case + Note + Curated Pick (-> public.recommendations), Support Ticket, Plan Update, CMS, Testimonial, Notifications
        const allCases = listScopedMatchmakerCases(admin.userId);
        const qaCase = allCases.find(
          (c) => c.customerProfileId === memberA.profileId
        );
        expect(qaCase).toBeDefined();
        assignMatchmakerCase(admin.userId, qaCase!.id, {
          matchmakerUserId: matchmaker.userId,
          status: "in_progress",
        });
        addMatchmakerCaseNote(matchmaker.userId, qaCase!.id, {
          note: "QA matchmaker intake note saved in PostgreSQL.",
          visibility: "customer_visible",
          curatedProfileId: memberB.profileId,
        });

        const ticket = createSupportTicket(memberA.userId, {
          category: "account_help",
          subject: "QA Support Ticket",
          description: "Testing PostgreSQL persistence for support tickets.",
          priority: "normal",
        });
        updateSupportTicket(support.userId, ticket.id, {
          status: "resolved",
          resolutionNote: "Resolved in QA.",
        });

        const { sessionId: adminSessionId } = createServerSession(admin.userId);
        const mfaOtp = await issueAdminMfaOtp(admin.userId);
        verifyAdminMfaStepUp({
          adminUserId: admin.userId,
          sessionId: adminSessionId,
          challengeId: mfaOtp.challengeId,
          code: mfaOtp.devPreviewCode!,
        });

        // Update PREMIUM_3M price & verify persistence
        adminUpdateCommercialPlan({
          adminUserId: admin.userId,
          sessionId: adminSessionId,
          planCode: "PREMIUM_3M",
          rawInput: { pricePaise: origPremiumPrice + 100 },
        });

        const qaSlug = `qa-page-${suffix}`;
        createdCmsSlugs.push(qaSlug);
        upsertCmsPage(admin.userId, adminSessionId, {
          slug: qaSlug,
          title: "QA PostgreSQL CMS Page",
          summary: "QA summary",
          bodyMarkdown: "Verified persisted in public.cms_pages.",
          isPublished: true,
        });

        const existingConsent = getStore().consentRecords.find(
          (c) => c.actorUserId === memberA.userId && c.decision === "granted"
        );
        expect(existingConsent).toBeDefined();
        const testimonial = publishConsentedTestimonial(
          admin.userId,
          adminSessionId,
          {
            displayName: "QA Consented Couple",
            story: "Verified persisted in public.testimonials with recorded consent.",
            publicationConsentRecordId: existingConsent!.id,
          }
        );
        createdTestimonialId = testimonial.id;

        const memberBNotif = getStore().notifications.find(
          (n) => n.userId === memberB.userId
        );
        expect(memberBNotif).toBeDefined();
        markNotificationRead(memberB.userId, memberBNotif!.id);
        updateNotificationPreferences(memberA.userId, {
          emailEnabled: true,
          whatsappOptIn: true,
        });

        // 10. Account Deletion Request
        requestAccountDeletion(memberC.userId, {
          reason: "QA deletion persistence test.",
          confirmDeletion: true,
        });

        await flushStoreToPostgres();

        // 11. DIRECT SQL AUDIT: Verify rows exist in ALL 26 normalized public.* tables + auth.users!
        const sqlChecks: Array<[string, string, unknown[]]> = [
          ["auth.users", `SELECT count(*)::int AS c FROM auth.users WHERE id = ANY($1::uuid[])`, [createdUserIds]],
          ["public.user_accounts", `SELECT count(*)::int AS c FROM public.user_accounts WHERE user_id = ANY($1::uuid[])`, [createdUserIds]],
          ["public.profiles", `SELECT count(*)::int AS c FROM public.profiles WHERE id = ANY($1::uuid[])`, [createdProfileIds]],
          ["public.profile_private", `SELECT count(*)::int AS c FROM public.profile_private WHERE profile_id = ANY($1::uuid[])`, [createdProfileIds]],
          ["public.profile_preferences", `SELECT count(*)::int AS c FROM public.profile_preferences WHERE profile_id = ANY($1::uuid[])`, [createdProfileIds]],
          ["public.profile_photos", `SELECT count(*)::int AS c FROM public.profile_photos WHERE profile_id = $1`, [memberA.profileId]],
          ["public.family_delegations", `SELECT count(*)::int AS c FROM public.family_delegations WHERE profile_id = $1`, [memberA.profileId]],
          ["public.consent_records", `SELECT count(*)::int AS c FROM public.consent_records WHERE actor_user_id = ANY($1::uuid[])`, [createdUserIds]],
          ["public.interests", `SELECT count(*)::int AS c FROM public.interests WHERE sender_profile_id = $1 AND status = 'accepted'`, [memberA.profileId]],
          ["public.contact_share_requests", `SELECT count(*)::int AS c FROM public.contact_share_requests WHERE id = $1 AND status = 'partially_approved'`, [csr.id]],
          ["public.blocks", `SELECT count(*)::int AS c FROM public.blocks WHERE blocker_profile_id = $1 AND blocked_profile_id = $2`, [memberA.profileId, memberC.profileId]],
          ["public.reports", `SELECT count(*)::int AS c FROM public.reports WHERE id = $1 AND status = 'resolved'`, [report.id]],
          ["public.plans", `SELECT count(*)::int AS c FROM public.plans WHERE plan_code = 'PREMIUM_3M' AND price_paise = $1`, [origPremiumPrice + 100]],
          ["public.plan_features", `SELECT count(*)::int AS c FROM public.plan_features`, []],
          ["public.orders", `SELECT count(*)::int AS c FROM public.orders WHERE id = $1 AND status = 'paid'`, [order.id]],
          ["public.payments", `SELECT count(*)::int AS c FROM public.payments WHERE order_id = $1 AND status = 'captured'`, [order.id]],
          ["public.subscriptions", `SELECT count(*)::int AS c FROM public.subscriptions WHERE user_id = $1 AND status = 'active'`, [memberA.userId]],
          ["public.matchmaker_cases", `SELECT count(*)::int AS c FROM public.matchmaker_cases WHERE id = $1 AND assigned_matchmaker_user_id = $2`, [qaCase!.id, matchmaker.userId]],
          ["public.matchmaker_case_notes", `SELECT count(*)::int AS c FROM public.matchmaker_case_notes WHERE case_id = $1`, [qaCase!.id]],
          ["public.recommendations", `SELECT count(*)::int AS c FROM public.recommendations WHERE source_profile_id = $1 AND suggested_profile_id = $2`, [memberA.profileId, memberB.profileId]],
          ["public.notifications", `SELECT count(*)::int AS c FROM public.notifications WHERE id = $1 AND status = 'read'`, [memberBNotif!.id]],
          ["public.support_tickets", `SELECT count(*)::int AS c FROM public.support_tickets WHERE id = $1 AND status = 'resolved'`, [ticket.id]],
          ["public.audit_logs", `SELECT count(*)::int AS c FROM public.audit_logs WHERE actor_user_id = ANY($1::uuid[])`, [createdUserIds]],
          ["public.cms_pages", `SELECT count(*)::int AS c FROM public.cms_pages WHERE slug = $1 AND is_published = TRUE`, [qaSlug]],
          ["public.testimonials", `SELECT count(*)::int AS c FROM public.testimonials WHERE id = $1 AND is_published = TRUE`, [testimonial.id]],
          ["public.webhook_events", `SELECT count(*)::int AS c FROM public.webhook_events WHERE provider_event_id = $1 AND processing_status = 'processed'`, [createdWebhookEventId]],
          ["public.account_deletion_requests", `SELECT count(*)::int AS c FROM public.account_deletion_requests WHERE user_id = $1 AND status = 'scheduled'`, [memberC.userId]],
        ];

        for (const [tableName, sql, params] of sqlChecks) {
          const res = await queryPostgres<{ c: number }>(sql, params);
          expect(
            res.rows[0]?.c ?? 0,
            `Expected persisted row(s) in ${tableName}`
          ).toBeGreaterThanOrEqual(1);
        }

        // 12. FULL CACHE WIPE & RE-HYDRATION CHECK
        forceInvalidateMemoryCacheForTests();
        const reloaded = await ensureStoreHydrated();

        expect(reloaded.userAccounts[memberA.userId]?.accountStatus).toBe("active");
        expect(reloaded.profiles[memberA.profileId]?.profileStatus).toBe("published");
        expect(reloaded.profilePrivate[memberA.profileId]?.contactEmail).toBe(
          `private-${memberA.email}`.toLowerCase()
        );
        expect(reloaded.profilePreferences[memberA.profileId]?.preferredCities).toContain("Pune");
        expect(reloaded.profilePhotos[photo1.id]?.visibility).toBe("by_owner_approval");
        expect(reloaded.profilePhotos[photo2.id]?.photoStatus).toBe("removed");
        expect(reloaded.familyDelegations[del2.id]?.status).toBe("active");
        expect(reloaded.interests[int2.id]?.status).toBe("accepted");
        expect(reloaded.contactShareRequests[csr.id]?.approvedFields).toEqual(["contact_email"]);
        expect(reloaded.plans.PREMIUM_3M?.pricePaise).toBe(origPremiumPrice + 100);
        expect(reloaded.orders[order.id]?.status).toBe("paid");
        expect(reloaded.matchmakerCases[qaCase!.id]?.curatedProfileIds).toContain(memberB.profileId);
        expect(reloaded.supportTickets[ticket.id]?.status).toBe("resolved");
        expect(reloaded.cmsPages[qaSlug]?.isPublished).toBe(true);
        expect(reloaded.testimonials[testimonial.id]?.isPublished).toBe(true);
        expect(reloaded.webhookEvents[`razorpay:${createdWebhookEventId}`]?.processingStatus).toBe("processed");
        expect(reloaded.notificationPreferences[memberA.userId]?.whatsappOptIn).toBe(true);

        // Verify login still works cleanly after full PostgreSQL re-hydration
        const loginAfter = loginAccount({
          email: memberA.email,
          password: "QaStrongPassword123",
        });
        expect(loginAfter.account.userId).toBe(memberA.userId);
      } finally {
        // Drain any in-flight async persistStore() write (e.g., from loginAccount) before deleting QA rows
        await flushStoreToPostgres().catch(() => undefined);

        // Restore original plan price and remove all temporary QA rows in FK-safe order
        await queryPostgres(
          `UPDATE public.plans SET price_paise = $1 WHERE plan_code = 'PREMIUM_3M'`,
          [origPremiumPrice]
        );
        if (createdTestimonialId) {
          await queryPostgres(`DELETE FROM public.testimonials WHERE id = $1`, [
            createdTestimonialId,
          ]);
        }
        if (createdCmsSlugs.length > 0) {
          await queryPostgres(
            `DELETE FROM public.cms_pages WHERE slug = ANY($1::text[])`,
            [createdCmsSlugs]
          );
        }
        if (createdWebhookEventId) {
          await queryPostgres(
            `DELETE FROM public.webhook_events WHERE provider_event_id = $1`,
            [createdWebhookEventId]
          );
        }
        if (createdProfileIds.length > 0) {
          await queryPostgres(
            `DELETE FROM public.matchmaker_case_notes WHERE case_id IN (SELECT id FROM public.matchmaker_cases WHERE customer_profile_id = ANY($1::uuid[]))`,
            [createdProfileIds]
          );
          await queryPostgres(
            `DELETE FROM public.matchmaker_cases WHERE customer_profile_id = ANY($1::uuid[])`,
            [createdProfileIds]
          );
          await queryPostgres(
            `DELETE FROM public.recommendations WHERE source_profile_id = ANY($1::uuid[]) OR suggested_profile_id = ANY($1::uuid[])`,
            [createdProfileIds]
          );
        }
        if (createdUserIds.length > 0) {
          await queryPostgres(
            `DELETE FROM public.subscriptions WHERE user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM public.payments WHERE order_id IN (SELECT id FROM public.orders WHERE user_id = ANY($1::uuid[]))`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM public.orders WHERE user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM public.account_deletion_requests WHERE user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM public.support_tickets WHERE user_id = ANY($1::uuid[]) OR assigned_agent_user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM public.reports WHERE assigned_admin_user_id = ANY($1::uuid[]) OR reporter_profile_id = ANY($2::uuid[])`,
            [createdUserIds, createdProfileIds]
          );
          await queryPostgres(
            `DELETE FROM public.contact_share_requests
             WHERE recipient_decided_by = ANY($1::uuid[])
                OR requester_profile_id = ANY($2::uuid[])
                OR recipient_profile_id = ANY($2::uuid[])`,
            [createdUserIds, createdProfileIds]
          );
          await queryPostgres(
            `DELETE FROM public.consent_records WHERE actor_user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM public.audit_logs WHERE actor_user_id = ANY($1::uuid[])`,
            [createdUserIds]
          );
          await queryPostgres(
            `DELETE FROM auth.users WHERE id = ANY($1::uuid[])`,
            [createdUserIds]
          );
        }
        // Reset companion runtime state cleanly by re-hydrating remaining real DB rows and syncing
        forceInvalidateMemoryCacheForTests();
        const cleanSnapshot = await ensureStoreHydrated();
        for (const uid of createdUserIds) {
          delete cleanSnapshot.userRoles[uid];
          delete cleanSnapshot.onboardingDrafts[uid];
          delete cleanSnapshot.notificationPreferences[uid];
          for (const [sid, s] of Object.entries(cleanSnapshot.sessions)) {
            if (s.userId === uid) delete cleanSnapshot.sessions[sid];
          }
          for (const [cid, c] of Object.entries(cleanSnapshot.otpChallenges)) {
            if (c.userId === uid) delete cleanSnapshot.otpChallenges[cid];
          }
        }
        for (const pid of createdProfileIds) {
          for (const [id, s] of Object.entries(cleanSnapshot.shortlists)) {
            if (s.ownerProfileId === pid || s.shortlistedProfileId === pid) {
              delete cleanSnapshot.shortlists[id];
            }
          }
          for (const [id, g] of Object.entries(cleanSnapshot.photoRevealGrants)) {
            if (g.ownerProfileId === pid || g.viewerProfileId === pid) {
              delete cleanSnapshot.photoRevealGrants[id];
            }
          }
          for (const [id, d] of Object.entries(cleanSnapshot.familyDelegations)) {
            if (d.profileId === pid) delete cleanSnapshot.familyDelegations[id];
          }
        }
        // Clear any leftover runtime auth credentials for cleaned users
        await queryPostgres(
          `UPDATE public.app_runtime_state
           SET payload = jsonb_build_object(
             'authCredentials', COALESCE(payload->'authCredentials', '{}'::jsonb) - $1::text[],
             'userRoles', COALESCE(payload->'userRoles', '{}'::jsonb) - $1::text[],
             'onboardingDrafts', COALESCE(payload->'onboardingDrafts', '{}'::jsonb) - $1::text[],
             'notificationPreferences', COALESCE(payload->'notificationPreferences', '{}'::jsonb) - $1::text[],
             'sessions', '{}'::jsonb,
             'otpChallenges', '{}'::jsonb,
             'shortlists', '{}'::jsonb,
             'photoRevealGrants', '{}'::jsonb,
             'adminMfaVerifiedSessions', '{}'::jsonb,
             'photoMeta', '{}'::jsonb,
             'orderMeta', '{}'::jsonb,
             'subscriptionMeta', '{}'::jsonb,
             'matchmakerCurated', '{}'::jsonb,
             'supportResolutionNotes', '{}'::jsonb,
             'deletionMeta', '{}'::jsonb,
             'contactShareMeta', '{}'::jsonb,
             'pendingDelegations', '{}'::jsonb
           ),
           updated_at = NOW()
           WHERE state_key = 'saanjh_runtime_v1'`,
          [createdUserIds]
        );
      }
    },
    45_000
  );
});

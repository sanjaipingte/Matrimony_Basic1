import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type {
  AccountDeletionRequestRecord,
  AuditLogRecord,
  BlockRecord,
  CmsPageRecord,
  ConsentRecord,
  ContactShareRequestRecord,
  FamilyDelegationRecord,
  InterestRecord,
  MatchmakerCaseNoteRecord,
  MatchmakerCaseRecord,
  NotificationPreferenceRecord,
  NotificationRecord,
  OnboardingDraftRecord,
  OrderRecord,
  OtpChallengeRecord,
  PaymentRecord,
  PhotoRevealGrantRecord,
  PlanRecord,
  ProfileDraftRecord,
  ProfilePhotoRecord,
  ProfilePreferencesRecord,
  ProfilePrivateRecord,
  ReportRecord,
  SessionRecord,
  ShortlistRecord,
  SubscriptionRecord,
  SupportTicketRecord,
  TestimonialRecord,
  UserAccountRecord,
  UserRoleCode,
  WebhookEventRecord,
} from "@/types/database";
import { AppServiceError, isDevAdapterAllowed } from "@/services/auth/crypto";

export interface DevStoreSnapshot {
  userAccounts: Record<string, UserAccountRecord>;
  userRoles: Record<string, UserRoleCode[]>;
  profiles: Record<string, ProfileDraftRecord>;
  profilePrivate: Record<string, ProfilePrivateRecord>;
  profilePreferences: Record<string, ProfilePreferencesRecord>;
  profilePhotos: Record<string, ProfilePhotoRecord>;
  accountDeletionRequests: Record<string, AccountDeletionRequestRecord>;
  shortlists: Record<string, ShortlistRecord>;
  interests: Record<string, InterestRecord>;
  blocks: Record<string, BlockRecord>;
  reports: Record<string, ReportRecord>;
  notifications: NotificationRecord[];
  notificationPreferences: Record<string, NotificationPreferenceRecord>;
  contactShareRequests: Record<string, ContactShareRequestRecord>;
  photoRevealGrants: Record<string, PhotoRevealGrantRecord>;
  plans: Record<string, PlanRecord>;
  orders: Record<string, OrderRecord>;
  payments: Record<string, PaymentRecord>;
  subscriptions: Record<string, SubscriptionRecord>;
  webhookEvents: Record<string, WebhookEventRecord>;
  matchmakerCases: Record<string, MatchmakerCaseRecord>;
  matchmakerCaseNotes: Record<string, MatchmakerCaseNoteRecord>;
  supportTickets: Record<string, SupportTicketRecord>;
  cmsPages: Record<string, CmsPageRecord>;
  testimonials: Record<string, TestimonialRecord>;
  adminMfaVerifiedSessions: Record<string, string>;
  onboardingDrafts: Record<string, OnboardingDraftRecord>;
  familyDelegations: Record<string, FamilyDelegationRecord>;
  consentRecords: ConsentRecord[];
  otpChallenges: Record<string, OtpChallengeRecord>;
  sessions: Record<string, SessionRecord>;
  auditLogs: AuditLogRecord[];
}

function createDefaultPlans(): Record<string, PlanRecord> {
  const nowIso = "2026-12-18T00:00:00.000Z";
  return {
    BASIC: {
      id: "plan-basic",
      planCode: "BASIC",
      planName: "SAANJH Basic",
      description:
        "Free profile creation, OTP channel check, and limited discovery.",
      pricePaise: 0,
      currency: "INR",
      durationDays: null,
      isActive: true,
      displayOrder: 1,
      features: {
        activeInterestLimit: 10,
        contactRequestLimit: 3,
        advancedSearch: false,
        prioritySupport: false,
        dedicatedMatchmaker: false,
      },
      updatedAt: nowIso,
    },
    PREMIUM_3M: {
      id: "plan-premium-3m",
      planCode: "PREMIUM_3M",
      planName: "SAANJH Premium",
      description:
        "Illustrative self-service membership with advanced search, higher interest allowance, and priority support.",
      pricePaise: 199900,
      currency: "INR",
      durationDays: 90,
      isActive: true,
      displayOrder: 2,
      features: {
        activeInterestLimit: 50,
        contactRequestLimit: 25,
        advancedSearch: true,
        prioritySupport: true,
        dedicatedMatchmaker: false,
      },
      updatedAt: nowIso,
    },
    ELITE_3M: {
      id: "plan-elite-3m",
      planCode: "ELITE_3M",
      planName: "SAANJH Elite",
      description:
        "Illustrative Premium membership plus dedicated human matchmaker, curated profiles, and assisted introductions.",
      pricePaise: 499900,
      currency: "INR",
      durationDays: 90,
      isActive: true,
      displayOrder: 3,
      features: {
        activeInterestLimit: 100,
        contactRequestLimit: 50,
        advancedSearch: true,
        prioritySupport: true,
        dedicatedMatchmaker: true,
      },
      updatedAt: nowIso,
    },
  };
}

function createEmptyStore(): DevStoreSnapshot {
  return {
    userAccounts: {},
    userRoles: {},
    profiles: {},
    profilePrivate: {},
    profilePreferences: {},
    profilePhotos: {},
    accountDeletionRequests: {},
    shortlists: {},
    interests: {},
    blocks: {},
    reports: {},
    notifications: [],
    notificationPreferences: {},
    contactShareRequests: {},
    photoRevealGrants: {},
    plans: createDefaultPlans(),
    orders: {},
    payments: {},
    subscriptions: {},
    webhookEvents: {},
    matchmakerCases: {},
    matchmakerCaseNotes: {},
    supportTickets: {},
    cmsPages: {
      "launch-notice": {
        id: "cms-launch-notice",
        slug: "launch-notice",
        title: "SAANJH Privacy-First Launch Standard",
        summary: "Editable CMS announcement controlled by authorized admins.",
        bodyMarkdown:
          "SAANJH Matrimony enforces mutual contact-sharing consent, blurred photos by default, and adult-controlled family delegation.",
        isPublished: true,
        updatedBy: null,
        updatedAt: "2026-12-18T00:00:00.000Z",
      },
    },
    testimonials: {},
    adminMfaVerifiedSessions: {},
    onboardingDrafts: {},
    familyDelegations: {},
    consentRecords: [],
    otpChallenges: {},
    sessions: {},
    auditLogs: [],
  };
}

const DEV_STORE_PATH = path.join(process.cwd(), ".saanjh-dev-store.json");

// Share a process-wide state holder on globalThis AND always sync with disk
// so isolated Next.js Turbopack route chunks NEVER read or write stale snapshots.
interface GlobalDevStoreState {
  store: DevStoreSnapshot | null;
  lastLoadedMtimeMs: number;
}

const globalHolder = globalThis as typeof globalThis & {
  __saanjhDevStoreState?: GlobalDevStoreState;
};

function getGlobalState(): GlobalDevStoreState {
  if (!globalHolder.__saanjhDevStoreState) {
    globalHolder.__saanjhDevStoreState = {
      store: null,
      lastLoadedMtimeMs: -1,
    };
  }
  return globalHolder.__saanjhDevStoreState;
}

function isTestEnv(): boolean {
  return process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);
}

function loadStoreFromDisk(filePath: string): DevStoreSnapshot {
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw) as Partial<DevStoreSnapshot>;
  return {
    ...createEmptyStore(),
    ...parsed,
    plans: {
      ...createDefaultPlans(),
      ...(parsed.plans ?? {}),
    },
  };
}

export function getStore(): DevStoreSnapshot {
  if (!isDevAdapterAllowed()) {
    throw new AppServiceError(
      "Production database credentials are not configured. Local development adapter is disabled in production.",
      503,
      "PERSISTENCE_NOT_CONFIGURED"
    );
  }

  const state = getGlobalState();

  if (isTestEnv()) {
    if (!state.store) {
      state.store = createEmptyStore();
    }
    return state.store;
  }

  // Always check disk mtime so separate Next.js route workers stay 100% in sync
  try {
    if (fs.existsSync(DEV_STORE_PATH)) {
      const stat = fs.statSync(DEV_STORE_PATH);
      if (!state.store || stat.mtimeMs !== state.lastLoadedMtimeMs) {
        state.store = loadStoreFromDisk(DEV_STORE_PATH);
        state.lastLoadedMtimeMs = stat.mtimeMs;
      }
      return state.store;
    }
  } catch {
    // Fall through to initialize clean store if disk read fails
  }

  if (!state.store) {
    state.store = createEmptyStore();
  }
  return state.store;
}

export function persistStore(store: DevStoreSnapshot): void {
  const state = getGlobalState();
  state.store = store;

  if (isTestEnv()) {
    return;
  }

  const serialized = JSON.stringify(store, null, 2);
  const tmpPath = `${DEV_STORE_PATH}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  try {
    fs.writeFileSync(tmpPath, serialized, "utf-8");
    try {
      fs.renameSync(tmpPath, DEV_STORE_PATH);
    } catch {
      // Fallback for Windows antivirus/brief lock on rename
      fs.writeFileSync(DEV_STORE_PATH, serialized, "utf-8");
      if (fs.existsSync(tmpPath)) {
        fs.unlinkSync(tmpPath);
      }
    }
    state.lastLoadedMtimeMs = fs.statSync(DEV_STORE_PATH).mtimeMs;
  } catch {
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // Ignore cleanup error
    }
  }
}

export function resetDevStoreForTests(): void {
  const state = getGlobalState();
  state.store = createEmptyStore();
  state.lastLoadedMtimeMs = -1;
}

/**
 * Exposed for QA regression tests verifying disk-reload synchronization across module boundaries.
 */
export function forceInvalidateMemoryCacheForTests(): void {
  const state = getGlobalState();
  state.store = null;
  state.lastLoadedMtimeMs = -1;
}

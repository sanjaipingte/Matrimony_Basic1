import crypto from "node:crypto";
import { z } from "zod";
import type {
  NotificationChannel,
  NotificationPreferenceRecord,
  NotificationRecord,
} from "@/types/database";
import { AppServiceError, isDevAdapterAllowed } from "@/services/auth/crypto";
import { getStore, persistStore } from "@/services/persistence/dev-store";

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_PATTERN = /(?:\+91[\s-]?)?[6-9]\d{9}\b/;

export const notificationPreferencesSchema = z
  .object({
    inAppEnabled: z.boolean().default(true),
    emailEnabled: z.boolean().default(true),
    smsEnabled: z.boolean().default(false),
    whatsappOptIn: z.boolean().default(false),
  })
  .strict();

/**
 * Privacy-safe lock-screen & outbound payload guard:
 * Never allows raw phone numbers or email addresses in notification text.
 */
export function sanitizeSafeNotificationText(rawText: string): string {
  return rawText
    .replace(new RegExp(EMAIL_PATTERN, "gi"), "[private contact hidden]")
    .replace(new RegExp(PHONE_PATTERN, "g"), "[private contact hidden]")
    .trim();
}

export function assertNotificationPayloadHasNoPrivateLeak(text: string): void {
  if (EMAIL_PATTERN.test(text) || PHONE_PATTERN.test(text)) {
    throw new AppServiceError(
      "Notification payload blocked: private phone or email details cannot appear in notification previews.",
      400,
      "UNSAFE_NOTIFICATION_CONTENT"
    );
  }
}

export function getNotificationPreferences(
  userId: string
): NotificationPreferenceRecord {
  const store = getStore();
  const existing = store.notificationPreferences[userId];
  if (existing) {
    return existing;
  }
  const defaults: NotificationPreferenceRecord = {
    userId,
    inAppEnabled: true,
    emailEnabled: true,
    smsEnabled: false,
    // WhatsApp strictly opt-in (off by default)
    whatsappOptIn: false,
    whatsappOptInAt: null,
    updatedAt: new Date().toISOString(),
  };
  store.notificationPreferences[userId] = defaults;
  persistStore(store);
  return defaults;
}

export function updateNotificationPreferences(
  userId: string,
  rawInput: unknown
): NotificationPreferenceRecord {
  const parsed = notificationPreferencesSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new AppServiceError(
      "Invalid notification preferences.",
      400,
      "VALIDATION_ERROR"
    );
  }

  const store = getStore();
  const prev = getNotificationPreferences(userId);
  const nowIso = new Date().toISOString();

  const updated: NotificationPreferenceRecord = {
    userId,
    inAppEnabled: parsed.data.inAppEnabled,
    emailEnabled: parsed.data.emailEnabled,
    smsEnabled: parsed.data.smsEnabled,
    whatsappOptIn: parsed.data.whatsappOptIn,
    whatsappOptInAt: parsed.data.whatsappOptIn
      ? prev.whatsappOptInAt ?? nowIso
      : null,
    updatedAt: nowIso,
  };
  store.notificationPreferences[userId] = updated;

  if (prev.whatsappOptIn !== updated.whatsappOptIn) {
    store.consentRecords.push({
      id: crypto.randomUUID(),
      actorUserId: userId,
      profileId: null,
      purpose: "whatsapp_notifications_opt_in",
      consentVersion: "1.0",
      decision: updated.whatsappOptIn ? "granted" : "withdrawn",
      scope: { channel: "whatsapp" },
      occurredAt: nowIso,
    });
  }

  persistStore(store);
  return updated;
}

export function dispatchPrivacySafeNotification(params: {
  userId: string;
  notificationType: string;
  title: string;
  body: string;
  actionPath?: string;
  requestedChannels?: NotificationChannel[];
}): {
  dispatched: NotificationRecord[];
  skippedChannels: Array<{ channel: NotificationChannel; reason: string }>;
} {
  const safeTitle = sanitizeSafeNotificationText(params.title);
  const safeBody = sanitizeSafeNotificationText(params.body);
  assertNotificationPayloadHasNoPrivateLeak(`${safeTitle} ${safeBody}`);

  const prefs = getNotificationPreferences(params.userId);
  const channels: NotificationChannel[] = params.requestedChannels ?? [
    "in_app",
    "email",
    "sms",
    "whatsapp",
  ];

  const store = getStore();
  const nowIso = new Date().toISOString();
  const dispatched: NotificationRecord[] = [];
  const skippedChannels: Array<{ channel: NotificationChannel; reason: string }> =
    [];

  for (const channel of channels) {
    if (channel === "in_app" && !prefs.inAppEnabled) {
      skippedChannels.push({ channel, reason: "disabled_by_user" });
      continue;
    }
    if (channel === "email" && !prefs.emailEnabled) {
      skippedChannels.push({ channel, reason: "disabled_by_user" });
      continue;
    }
    if (channel === "sms" && !prefs.smsEnabled) {
      skippedChannels.push({ channel, reason: "disabled_by_user" });
      continue;
    }
    if (channel === "whatsapp" && !prefs.whatsappOptIn) {
      skippedChannels.push({ channel, reason: "whatsapp_opt_in_required" });
      continue;
    }

    const externalChannel =
      channel === "email" || channel === "sms" || channel === "whatsapp";
    const status =
      externalChannel && !isDevAdapterAllowed() ? "queued" : "delivered";

    const record: NotificationRecord = {
      id: crypto.randomUUID(),
      userId: params.userId,
      notificationType: params.notificationType,
      channel,
      safePayload: {
        title: safeTitle,
        body: safeBody,
        actionPath: params.actionPath,
      },
      status,
      createdAt: nowIso,
      sentAt: status === "delivered" ? nowIso : null,
      readAt: null,
    };
    store.notifications.push(record);
    dispatched.push(record);
  }

  persistStore(store);
  return { dispatched, skippedChannels };
}

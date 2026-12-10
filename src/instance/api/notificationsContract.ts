import { z } from "zod";
import { isValidTimeZone } from "./isValidTimeZone";

export const NOTIFICATIONS_API_PATHS = {
  settings: "/api/notifications/settings",
  subscriptions: "/api/notifications/subscriptions",
  subscriptionsRemove: "/api/notifications/subscriptions/remove",
  test: "/api/notifications/test",
  history: "/api/notifications/history",
} as const;

export const TEST_HOOK_PATHS = {
  run: "/api/test/notifications/run",
  sent: "/api/test/notifications/sent",
  pushSink: "/__test/push-sink",
  pushSinkEndpoint: (id: string) => `/__test/push-sink/${encodeURIComponent(id)}`,
} as const;

export const ALERT_KINDS = ["deadline", "payment_overdue", "statement_missing", "reserve_low", "threshold", "weekly_summary"] as const;
export const CHANNELS = ["push", "email"] as const;

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const notificationPrefsSchema = z.object({
  channels: z.object({ push: z.boolean(), email: z.boolean() }),
  email: z.email().nullable(),
  alerts: z.object({
    deadline: z.boolean(),
    payment_overdue: z.boolean(),
    statement_missing: z.boolean(),
    reserve_low: z.boolean(),
    threshold: z.boolean(),
    weekly_summary: z.boolean(),
  }),
  leadDays: z.number().int().min(0).max(60),
  paymentGraceDays: z.number().int().min(0).max(90),
  statementDay: z.number().int().min(1).max(28),
  quietHours: z.object({ start: hhmm, end: hhmm }).nullable(),
  timeZone: z.string().min(1).max(64).refine(isValidTimeZone),
});

export const serverCapabilitiesSchema = z.object({
  pushAvailable: z.boolean(),
  vapidPublicKey: z.string().nullable(),
  emailAvailable: z.boolean(),
  ownerEmail: z.string(),
});

export const notificationSettingsResponseSchema = z.object({
  prefs: notificationPrefsSchema,
  server: serverCapabilitiesSchema,
});

export const pushSubscriptionRequestSchema = z.object({
  endpoint: z.url().max(2048),
  keys: z.object({ p256dh: z.string().min(1).max(256), auth: z.string().min(1).max(64) }),
  label: z.string().max(120),
});

export const pushSubscriptionInfoSchema = z.object({
  id: z.string(),
  label: z.string(),
  endpointHost: z.string(),
  createdAt: z.string(),
});

export const subscriptionListSchema = z.object({ subscriptions: z.array(pushSubscriptionInfoSchema) });
export const subscriptionCreatedSchema = z.object({ id: z.string() });
export const subscriptionRemoveRequestSchema = z.object({ endpoint: z.url().max(2048) });

export const channelResultSchema = z.object({
  channel: z.enum(CHANNELS),
  ok: z.boolean(),
  detail: z.string(),
});

export const sendResultSchema = z.object({ results: z.array(channelResultSchema) });

export const sentNotificationSchema = z.object({
  key: z.string(),
  kind: z.string(),
  title: z.string(),
  sentAt: z.string(),
  channels: z.array(channelResultSchema),
});

export const historyResponseSchema = z.object({ items: z.array(sentNotificationSchema) });

export const testRunRequestSchema = z.object({ at: z.iso.datetime({ offset: true }) });

export const testRunResponseSchema = z.object({
  skipped: z.enum(["none", "quiet_hours", "disabled"]),
  sent: z.array(z.object({ key: z.string(), kind: z.enum(ALERT_KINDS), title: z.string(), channels: z.array(channelResultSchema) })),
});

export const pushSinkRecordSchema = z.object({
  id: z.string(),
  receivedAt: z.string(),
  headers: z.record(z.string(), z.string()),
  bodyBase64: z.string(),
});

export const pushSinkListSchema = z.object({ records: z.array(pushSinkRecordSchema) });

export type NotificationSettingsResponse = z.infer<typeof notificationSettingsResponseSchema>;
export type ServerCapabilities = z.infer<typeof serverCapabilitiesSchema>;
export type PushSubscriptionRequest = z.infer<typeof pushSubscriptionRequestSchema>;
export type PushSubscriptionInfo = z.infer<typeof pushSubscriptionInfoSchema>;
export type ChannelResult = z.infer<typeof channelResultSchema>;
export type SendResult = z.infer<typeof sendResultSchema>;
export type SentNotification = z.infer<typeof sentNotificationSchema>;
export type TestRunResponse = z.infer<typeof testRunResponseSchema>;
export type PushSinkRecord = z.infer<typeof pushSinkRecordSchema>;

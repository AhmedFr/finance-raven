import type { NotificationPrefs } from "../../../domain/notifications/notifications.types";
import type { NotificationSettingsResponse } from "../../../instance/api/notificationsContract";

export const DEFAULT_PREFS_FIXTURE: NotificationPrefs = {
  channels: { push: false, email: false },
  email: null,
  alerts: { deadline: true, payment_overdue: true, statement_missing: true, reserve_low: true, threshold: true, weekly_summary: false },
  leadDays: 7,
  paymentGraceDays: 7,
  statementDay: 5,
  quietHours: { start: "21:00", end: "08:00" },
  timeZone: "Europe/Paris",
};

export const SETTINGS_FIXTURE: NotificationSettingsResponse = {
  prefs: DEFAULT_PREFS_FIXTURE,
  server: { pushAvailable: true, vapidPublicKey: "BPublicKeyExample", emailAvailable: true, ownerEmail: "owner@example.test" },
};

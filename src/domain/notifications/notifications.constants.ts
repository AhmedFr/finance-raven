import type { AlertKind, NotificationPrefs } from "./notifications.types";

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  channels: { push: false, email: false },
  email: null,
  alerts: {
    deadline: true,
    payment_overdue: true,
    statement_missing: true,
    reserve_low: true,
    threshold: true,
    weekly_summary: false,
  },
  leadDays: 7,
  paymentGraceDays: 7,
  statementDay: 5,
  quietHours: { start: "21:00", end: "08:00" },
  timeZone: "Europe/Paris",
};

export const ALERT_KIND_LABELS: Record<AlertKind, string> = {
  deadline: "Échéances",
  payment_overdue: "Paiement attendu non reçu",
  statement_missing: "Relevé du mois manquant",
  reserve_low: "Réserve fiscale trop basse",
  threshold: "Seuils",
  weekly_summary: "Résumé de la semaine",
};

export const MONTH_NAMES = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

export const THRESHOLD_CHECK_IDS = ["cap", "tva"] as const;
export const NOTIFIED_DEADLINE_KINDS = ["urssaf", "ir", "cfe", "bascule"] as const;
export const PROJECTION_HORIZON_YEARS = 4;
export const PUSH_PAYLOAD_MAX_BYTES = 3000;
export const TEST_KEY_PREFIX = "test:";
export const TEST_ALERT_TITLE = "Notification de test";
export const TEST_ALERT_BODY = "Si tu lis ceci, les notifications de finance-raven fonctionnent.";

import type { QuietHours } from "../../../domain/notifications/notifications.types";

export const DEFAULT_QUIET_HOURS: QuietHours = { start: "21:00", end: "08:00" };

export const LIMITS = {
  leadDays: { min: 0, max: 60 },
  paymentGraceDays: { min: 0, max: 90 },
  statementDay: { min: 1, max: 28 },
} as const;

export const MESSAGES = {
  loading: "Chargement des réglages de notifications…",
  loadFailed: "Impossible de charger les réglages de notifications.",
  retry: "Réessayer",
  saved: "Réglages enregistrés",
  saveFailed: "Enregistrement impossible. Vérifie les valeurs et réessaie.",
  save: "Enregistrer",
  saving: "Enregistrement…",
  testFailed: "Envoi du test impossible.",
  pushFailed: "Impossible de modifier les notifications push sur cet appareil.",
} as const;

export const CHANNEL_NAMES: Record<"push" | "email", string> = { push: "Push", email: "E-mail" };

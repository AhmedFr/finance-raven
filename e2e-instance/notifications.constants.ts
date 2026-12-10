export const NOTIFICATIONS_TEXTS = {
  card: "Notifications",
  push: "Notifications push",
  email: "E-mail",
  save: "Enregistrer",
  saved: "Réglages enregistrés",
  sendTest: "Envoyer une notification de test",
  testTitle: "Notification de test",
} as const;

export const NOTIFICATIONS_API = {
  settings: "/api/notifications/settings",
  subscriptions: "/api/notifications/subscriptions",
  accounts: (id: string) => `/api/accounts/${encodeURIComponent(id)}`,
} as const;

export const FIXTURE_INSTANT = "2026-12-26T09:00:00+01:00";

export const FIXTURE_ACCOUNT = {
  id: "acc-notifications-e2e",
  bank: "Banque Test",
  label: "Compte notifications",
  currency: "EUR",
  scope: "pro",
  kind: "courant",
  openingBalance: null,
} as const;

export const FIXTURE_TITLES = {
  deadline: /^URSSAF : déclaration et paiement avant le 31 déc\./,
  statement: /^Relevé de novembre 2026 manquant : Compte notifications$/,
};

export const MAIL_BATCH_SUBJECT = /alertes finance-raven$/;

export const INSTANCE_URL = process.env.INSTANCE_URL ?? "http://localhost:8080";
export const LOCAL_URL = process.env.LOCAL_URL ?? "http://localhost:4175";
export const OWNER_EMAIL = process.env.INSTANCE_EMAIL ?? "owner@example.test";
export const OWNER_PASSWORD = process.env.INSTANCE_PASSWORD ?? "correct-horse-battery";
export const WRONG_PASSWORD = "not-the-right-password";
export const SETUP_TOKEN = process.env.INSTANCE_SETUP_TOKEN ?? "";

export const FIGURE_ROUTES = ["/", "/encaissements", "/impots", "/depenses", "/bascule/simulateur"] as const;

export const TEXTS = {
  setupTitle: "Créer ton compte",
  setupSubmit: "Créer le compte",
  emailField: "E-mail",
  passwordField: "Mot de passe",
  confirmField: "Confirme le mot de passe",
  tokenField: "Code d'installation",
  passkeyOfferTitle: "Ajouter une passkey ?",
  passkeyLater: "Plus tard",
  loginTitle: "Connexion",
  loginSubmit: "Se connecter",
  loginPasskey: "Se connecter avec une passkey",
  loginWrong: "E-mail ou mot de passe incorrect.",
  loading: "Chargement de ton instance…",
  addPasskey: "Ajouter une passkey",
  logout: "Se déconnecter",
  settingsEyebrow: "Données sur ton instance",
  instanceCard: "Instance",
  syncDone: "Synchronisé",
  importLanding: "J'ai une sauvegarde",
  importSettings: "Importer une sauvegarde",
  importConfirm: "Remplacer",
  exportJson: "Exporter (JSON)",
  demoButton: "Essayer avec des données de démo",
  imported: "Sauvegarde importée sur ton instance.",
  conflict: "Tes données ont changé sur un autre appareil. La dernière version a été rechargée.",
  offlineBanner: "Hors ligne : tu vois la dernière copie enregistrée. Tes modifications ne seront pas enregistrées.",
  addPurchase: "Ajouter un achat",
  purchaseLabel: "Libellé",
  purchaseAmount: "Montant",
  purchaseSubmit: "Ajouter",
} as const;

export const RELEVES_TEXTS = {
  statementsApi: "/api/statements",
  statementFileApi: (id: string) => `/api/statements/${encodeURIComponent(id)}/file`,
  transactionsApi: "/api/transactions",
  stateApi: "/api/state",
  octoberPeriodKey: "m24321-24321",
} as const;

export const PASSKEY_COUNT = /\d+ passkeys?/;

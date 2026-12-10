export const BUDGET_FILES = {
  revolutNov: "revolut-2026-11.csv",
  lclNov: "lcl-2026-11.csv",
  revolutDec: "revolut-2026-12.csv",
} as const;

export const FIXED_NOW = new Date("2026-12-15T10:00:00");
export const NOV = "2026-11";
export const DEC = "2026-12";
export const SHOT_VIEWPORT = { width: 360, height: 780 } as const;

export const NOV_IMPORTS = [
  { file: BUDGET_FILES.revolutNov, accountName: "Revolut", scope: "Perso" },
  { file: BUDGET_FILES.lclNov, accountName: "LCL", scope: "Perso" },
] as const;

export const CASINO = { label: "Supermarché Casino", match: "SUPERMARCHE CASINO" } as const;
export const BAKERY = { label: "Boulangerie Paul", match: "BOULANGERIE PAUL" } as const;
export const GROCERIES = "Courses";
export const GROCERIES_TARGET = 300;
export const GROCERIES_DEC_ACTUAL = 60.8;
export const AUTO_SHARE_DEC = 50;

export const SUBSCRIPTION = { label: "Spotify", amount: "11.99", start: "2026-01-01" } as const;
export const DEBT = {
  creditor: "Banque Exemple",
  amount: 3000,
  start: "2026-01-01",
  monthly: "150",
  firstDue: "2026-01-05",
  repaymentLabel: "Prêt Banque Exemple",
  remainingAfter: 2850,
} as const;

export const BUDGET_TEXTS = {
  transactionRow: (title: string) => `Ouvrir la transaction ${title}`,
  categoryGroup: "Catégorie",
  matchField: "Le libellé contient",
  alwaysHere: "Toujours classer ici",
  alwaysHereQueue: "Toujours classer ainsi",
  skip: "Passer",
  chipsGroup: "Choisir une catégorie",
  ruleToast: "Règle créée",
  linkToast: "Rapprochement enregistré",
  repaymentToast: "Remboursement enregistré",
  editCategory: (label: string) => `Modifier ${label}`,
  targetField: "Objectif mensuel (€)",
  save: "Enregistrer",
  confirm: "Confirmer",
  addSubscription: "Ajouter un abonnement",
  addDebt: "Ajouter une dette",
  paidThisMonth: "Payé ce mois-ci",
} as const;

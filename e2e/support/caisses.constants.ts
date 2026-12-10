export const CAISSES_TEXTS = {
  settingsLink: "Réglages",
  caissesLink: "Caisses",
  ruleLink: "Règle de répartition",
  createButton: "Créer mes caisses",
  edit: "Modifier",
  save: "Enregistrer",
  goalField: "Objectif",
  accountField: "Compte",
  amountField: "Montant",
  dateField: "Date",
  typeField: "Type",
  openingType: "Montant de départ",
  addMovement: "Ajouter",
  reservePercentField: "Pourcentage du brut",
  fixedField: "Montant fixe",
  exampleField: "Exemple sur un encaissement de",
  saveRule: "Enregistrer la règle",
  ruleSaved: "Règle enregistrée",
  receiptTitle: "Répartir cet encaissement",
  taxTitle: "Sortie de la réserve fiscale",
  validateReceipt: "Valider la répartition",
  validateTax: "Valider la sortie",
  receiptSaved: "Répartition enregistrée",
  taxSaved: "Sortie enregistrée",
  noTransfer: "Aucun virement : l'argent reste sur le compte.",
  amountFor: (label: string) => `Montant pour ${label}`,
  sharePercentFor: (label: string) => `Pourcentage pour ${label}`,
} as const;

export const ENVELOPES = {
  reserve: "Réserve fiscale",
  life: "Vie courante",
  precaution: "Précaution",
  projects: "Projets",
  property: "Achat immobilier",
} as const;

export const RESERVE_ACCOUNT = "Indy";
export const RECEIVING_ACCOUNT = "Wise EUR";
export const PRECAUTION_GOAL = 500;
export const OPENING_AMOUNT = 1000;
export const OPENING_DATE = "2026-11-01";
export const RULE_FIXED = 1000;
export const RULE_RESERVE_PERCENT = 25;
export const RULE_SHARES = [
  { label: ENVELOPES.precaution, percent: 60 },
  { label: ENVELOPES.projects, percent: 40 },
  { label: ENVELOPES.property, percent: 0 },
] as const;

export const EXAMPLE_GROSS = 3000;
export const RECEIPT_LINES: Record<string, number> = {
  [ENVELOPES.reserve]: 750,
  [ENVELOPES.life]: 1000,
  [ENVELOPES.precaution]: 500,
  [ENVELOPES.projects]: 750,
  [ENVELOPES.property]: 0,
};
export const RECEIPT_TRANSFER = { text: "Wise EUR vers Indy", amount: 750 } as const;
export const BALANCES_AFTER_RECEIPT: Record<string, number> = {
  [ENVELOPES.reserve]: 1750,
  [ENVELOPES.life]: 1000,
  [ENVELOPES.precaution]: 500,
  [ENVELOPES.projects]: 750,
  [ENVELOPES.property]: 0,
};
export const URSSAF_AMOUNT = 1234;
export const RESERVE_AFTER_URSSAF = 516;

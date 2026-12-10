export const CONTROLE_NOW = new Date("2026-12-15T10:00:00");

export const POINT_IDS = [
  "ledger", "reconciled", "pro_account", "declarations", "declared_vs_calculated", "documents", "journal", "dossier",
] as const;

export type PointId = (typeof POINT_IDS)[number];

export const EXPECTED_BADGES: Record<PointId, string> = {
  ledger: "OK",
  reconciled: "À vérifier",
  pro_account: "OK",
  declarations: "À faire",
  declared_vs_calculated: "Non applicable",
  documents: "À vérifier",
  journal: "OK",
  dossier: "OK",
};

export const BADGES_AFTER_DECLARATION: Record<PointId, string> = {
  ...EXPECTED_BADGES,
  declared_vs_calculated: "OK",
};

export const LEDGER_HEADERS = [
  "Date d'encaissement", "Client", "Nature de la prestation", "Montant (EUR)", "Mode de règlement", "Référence", "Montant d'origine", "Devise",
];

export const DECLARATION_PERIOD = "oct. 2026";
export const DECLARATION_REFERENCE = "Accusé de réception URSSAF octobre";
export const CSV_SEPARATOR = ";";

export const TEXTS = {
  heading: "Contrôle",
  nav: "Sections Contrôle",
  dashboardChecks: "À vérifier",
  dashboardTodo: /points? de contrôle à traiter/,
  ledgerButton: "Télécharger le livre des recettes",
  zipButton: "Télécharger le dossier zip",
  declare: "Déclarer",
  save: "Enregistrer",
  reference: "Référence",
  referenceField: "Numéro ou texte de référence",
  savedToast: "Déclaration enregistrée",
  exportJournal: "Exporter le journal",
  journalNav: "Journal",
  declarationsNav: "Déclarations",
} as const;

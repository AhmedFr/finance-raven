export const FILES = {
  wise: "wise-eur-2026-11.csv",
  revolut: "revolut-2026-11.csv",
  revolutOverlap: "revolut-2026-11-chevauchement.csv",
  lcl: "lcl-2026-11.csv",
  lclPdfOct: "lcl-2026-10.pdf",
  lclPdfNov: "lcl-2026-11.pdf",
  tradeRepublicPdf: "trade-republic-2026-11.pdf",
  indy: "indy-2026-11.csv",
  indyStatement: "indy-releve-2026-11.csv",
  unknown: "autre-banque-2026-11.csv",
  baseBackup: "base-backup.json",
} as const;

export interface MonthImport {
  file: string;
  accountName: string;
  scope: "Pro" | "Perso";
  verified?: boolean;
}

export const MONTH_IMPORTS: MonthImport[] = [
  { file: FILES.wise, accountName: "Wise EUR", scope: "Pro" },
  { file: FILES.revolut, accountName: "Revolut", scope: "Perso" },
  { file: FILES.lcl, accountName: "LCL", scope: "Perso" },
  { file: FILES.indy, accountName: "Indy", scope: "Pro", verified: true },
];

export const OVERLAP_NEW_ROWS = 2;
export const IMPORT_BUDGET_MS = 120_000;
export const RECEIPT_LABEL = "Mission novembre";
export const URSSAF_PERIOD_LABEL = "oct. 2026";
export const URSSAF_PERIOD_SWITCH = `Payé · ${URSSAF_PERIOD_LABEL}`;
export const UNKNOWN_BANK = "Autre banque";
export const SHOT_VIEWPORT = { width: 360, height: 780 } as const;

export const TEXTS = {
  settingsLink: "Réglages",
  dataCard: "Données",
  importLink: "Importer un relevé",
  accountsLink: "Comptes",
  transactionsLink: "Transactions",
  landingImport: "J'ai une sauvegarde",
  replace: "Remplacer",
  confirmImport: "Confirmer l'import",
  importAnother: "Importer un autre relevé",
  accountName: "Nom du compte",
  usage: "Usage",
  confirm: "Confirmer",
  readFile: "Lire le fichier",
  unknownFormat: "Format inconnu",
  toConfirm: "Format à confirmer",
  transfersFilter: "Virements internes",
  transferBadge: "Virement interne",
  suggestionsHeading: "Rapprochements proposés",
  toastMatched: "Rapprochement enregistré",
  received: "Reçu",
  yearGroup: "Année",
} as const;

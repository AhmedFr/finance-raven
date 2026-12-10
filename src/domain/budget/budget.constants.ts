import type { Category } from "./budget.types";

export const DEFAULT_CATEGORY_ID = "autre";
export const AUTO_SHARE_TARGET = 0.9;
export const BUDGET_AVG_WINDOWS = [3, 12] as const;
export const NO_CATEGORY_LABEL = "Sans catégorie";

export const RULE_STOP_WORDS: readonly string[] = [
  "CB", "CARTE", "PRLV", "SEPA", "VIR", "VIREMENT", "PAIEMENT", "ACHAT", "FACTURE", "RECU", "EMIS",
  "DE", "DU", "LA", "LE", "LES", "DES", "ET", "A", "AU", "PAR",
];

export const DEFAULT_CATEGORIES: readonly Category[] = [
  { id: "logiciels-services", label: "Logiciels et services", scope: "pro", monthlyTarget: null, archived: false },
  { id: "materiel", label: "Matériel", scope: "pro", monthlyTarget: null, archived: false },
  { id: "telephone-internet", label: "Téléphone et internet", scope: "perso", monthlyTarget: null, archived: false },
  { id: "formation", label: "Formation", scope: "pro", monthlyTarget: null, archived: false },
  { id: "transport", label: "Transport", scope: "perso", monthlyTarget: null, archived: false },
  { id: "maison", label: "Maison", scope: "perso", monthlyTarget: null, archived: false },
  { id: "loisirs", label: "Loisirs", scope: "perso", monthlyTarget: null, archived: false },
  { id: "sante", label: "Santé", scope: "perso", monthlyTarget: null, archived: false },
  { id: "autre", label: "Autre", scope: "perso", monthlyTarget: null, archived: false },
  { id: "courses", label: "Courses", scope: "perso", monthlyTarget: null, archived: false },
  { id: "restaurants", label: "Restaurants", scope: "perso", monthlyTarget: null, archived: false },
  { id: "frais-bancaires", label: "Frais bancaires", scope: "pro", monthlyTarget: null, archived: false },
];

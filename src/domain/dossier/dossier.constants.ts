import type { MicroTax } from "../statuses/statuses.types";
import type { CaKind } from "./dossier.types";

export const CA_KIND_ORDER: CaKind[] = ["real", "planned", "projected"];

export const CSV_FILENAMES = {
  situation: "situation.csv",
  ca: "ca-par-annee.csv",
  charges: "charges.csv",
  proExpenses: "depenses-pro.csv",
  simulator: "simulateur.csv",
  assumptions: "simulateur-hypotheses.csv",
  questions: "questions.csv",
} as const;

export const CSV_HEADERS = {
  situation: ["Rubrique", "Valeur"],
  ca: ["Année", "Client", "Devise", "Type", "Montant en devise", "Montant en EUR"],
  charges: ["Année", "Libellé", "Montant en EUR"],
  proExpenses: ["Année", "Type", "Date", "Libellé", "Catégorie", "Montant en devise", "Devise", "Montant en EUR"],
  simulator: [
    "Année", "Option", "Disponible", "Net dans ta poche (bas)", "Net dans ta poche", "Net dans ta poche (haut)",
    "Reste dans la société", "Rémunération", "Dividendes", "Cotisations", "Impôt sur le revenu", "Impôt sur les sociétés",
    "Impôt sur les dividendes", "Frais fixes", "Trimestres de retraite", "Alertes", "Impôt micro",
  ],
  assumptions: ["Option", "Hypothèse", "Vérifiée", "Source"],
  questions: ["Question", "Réponse"],
} as const;

export const MICRO_TAX_LABELS: Record<MicroTax, string> = { bareme: "Barème", vfl: "Versement libératoire" };

export const CSV_KIND_LABELS: Record<CaKind, string> = { real: "Réel", planned: "Prévu", projected: "Projeté" };

export const PRO_EXPENSE_TYPES = { purchase: "Achat", subscription: "Abonnement", projectedSubscription: "Abonnement (projection)" } as const;

import type { AllocationOrigin } from "../../../domain/caisses";

export const ORIGIN_LABELS: Record<AllocationOrigin, string> = {
  split: "Répartition",
  tax_payment: "Paiement d'impôt",
  manual: "Mouvement",
  opening: "Montant de départ",
};

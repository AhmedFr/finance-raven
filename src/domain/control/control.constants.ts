import type { ControlPointId } from "./control.types";

export const CONTROL_FILENAMES = {
  ledger: "livre-des-recettes.csv",
  reconciliations: "rapprochements.csv",
  declarations: "declarations.csv",
  journal: "journal.csv",
} as const;

export const LEDGER_HEADERS = [
  "Date d'encaissement", "Client", "Nature de la prestation", "Montant (EUR)", "Mode de règlement", "Référence", "Montant d'origine", "Devise",
] as const;

export const RECONCILIATION_HEADERS = ["Date", "Client", "Libellé", "Montant (EUR)", "Rapproché", "Ligne bancaire", "Compte"] as const;

export const DECLARATIONS_HEADERS = [
  "Période", "Échéance", "CA calculé", "CA déclaré", "Écart", "Cotisations déclarées", "Déclarée le", "Preuve", "Empreinte SHA-256",
] as const;

export const DECLARATION_TOLERANCE_EUR = 1;

export const CONTROL_POINT_ORDER: ControlPointId[] = [
  "ledger", "reconciled", "pro_account", "declarations", "declared_vs_calculated", "documents", "journal", "dossier",
];

export const CONTROL_FIX: Record<ControlPointId, { path: string; label: string }> = {
  ledger: { path: "/controle#livre", label: "Voir le livre des recettes" },
  reconciled: { path: "/donnees/transactions", label: "Rapprocher les encaissements" },
  pro_account: { path: "/donnees/comptes", label: "Ajouter un compte pro" },
  declarations: { path: "/controle/declarations", label: "Enregistrer les déclarations" },
  declared_vs_calculated: { path: "/controle/declarations", label: "Comparer les déclarations" },
  documents: { path: "/donnees/import", label: "Importer les relevés" },
  journal: { path: "/controle/journal", label: "Voir le journal" },
  dossier: { path: "/controle#dossier", label: "Télécharger le dossier" },
};

export const LOCAL_DOCUMENTS_DETAIL = "Empreintes gardées, fichiers non conservés en mode local";

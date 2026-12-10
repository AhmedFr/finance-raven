import type { JournalKind } from "./journal.types";

export const JOURNAL_LIMIT = 500;

export const JOURNAL_KIND_LABELS: Record<JournalKind, string> = {
  entry_created: "Encaissement créé",
  entry_edited: "Encaissement modifié",
  entry_deleted: "Encaissement supprimé",
  reconciliation_confirmed: "Rapprochement confirmé",
  allocation_added: "Affectation ajoutée",
  allocation_removed: "Affectation retirée",
  category_rule_created: "Règle créée",
  category_rule_edited: "Règle modifiée",
  category_rule_deleted: "Règle supprimée",
  declaration_saved: "Déclaration enregistrée",
  declaration_deleted: "Déclaration supprimée",
  backup_imported: "Sauvegarde importée",
};

export const JOURNAL_CSV_HEADERS = ["Date", "Type", "Résumé", "Champ", "Avant", "Après"] as const;

export const JOURNAL_NONE = "Aucun";
export const PROOF_HASH_LENGTH = 12;

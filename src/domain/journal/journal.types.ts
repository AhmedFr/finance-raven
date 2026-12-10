export type JournalKind =
  | "entry_created"
  | "entry_edited"
  | "entry_deleted"
  | "reconciliation_confirmed"
  | "allocation_added"
  | "allocation_removed"
  | "category_rule_created"
  | "category_rule_edited"
  | "category_rule_deleted"
  | "declaration_saved"
  | "declaration_deleted"
  | "backup_imported";

export interface JournalChange {
  field: string;
  before: string;
  after: string;
}

export interface JournalEvent {
  id: string;
  at: string;
  kind: JournalKind;
  summary: string;
  subjectId: string | null;
  changes: JournalChange[];
}

export interface JournalContext {
  id: string;
  at: string;
}

export interface JournalLog {
  events: JournalEvent[];
  dropped: number;
}

export interface JournalFilter {
  kinds?: JournalKind[];
  from?: string;
  to?: string;
  query?: string;
}

import type { Entry, PaidFlags, Profile, Source } from "../model.types";
import type { Ledger } from "../ledger/ledger.types";
import type { Account, Statement, Transaction } from "../statements/statements.types";
import type { UrssafPeriod } from "../urssaf/urssaf.types";
import type { JournalLog } from "../journal/journal.types";

export interface FileProof {
  kind: "file";
  fileName: string;
  sha256: string;
  size: number;
  mime: string;
  stored: boolean;
}

export interface ReferenceProof {
  kind: "reference";
  text: string;
}

export type DeclarationProof = FileProof | ReferenceProof;

export interface Declaration {
  id: string;
  periodKey: string;
  declaredCa: number;
  declaredContributions: number | null;
  filedOn: string;
  proof: DeclarationProof | null;
}

export type DeclarationInput = Omit<Declaration, "id">;

export interface ControlData {
  declarations: Declaration[];
  journal: JournalLog;
}

export type ControlPointId =
  | "ledger"
  | "reconciled"
  | "pro_account"
  | "declarations"
  | "declared_vs_calculated"
  | "documents"
  | "journal"
  | "dossier";

export type ControlStatus = "ok" | "warn" | "todo" | "na";

export interface ControlPoint {
  id: ControlPointId;
  status: ControlStatus;
  title: string;
  detail: string;
  fixPath: string;
  fixLabel: string;
}

export interface LedgerRow {
  entryId: string;
  date: string;
  client: string;
  nature: string;
  amountEur: number;
  paymentMethod: string;
  reference: string;
  originalAmount: number;
  currency: string;
}

export interface ReconciliationSummary {
  received: number;
  reconciled: number;
  share: number;
  unreconciled: Entry[];
}

export type DeclarationRowStatus = "ok" | "difference" | "missing" | "not_due";

export interface DeclarationRow {
  period: UrssafPeriod;
  calculatedCa: number;
  declaration: Declaration | null;
  difference: number | null;
  status: DeclarationRowStatus;
}

export interface DocumentsSummary {
  total: number;
  withFile: number;
  missing: Statement[];
}

export interface ControlInput {
  today: string;
  ledger: Ledger;
  profile: Profile;
  sources: Source[];
  entries: Entry[];
  paid: PaidFlags;
  accounts: Account[];
  statements: Statement[];
  transactions: Transaction[];
  statementsReady: boolean;
  declarations: Declaration[];
  journal: JournalLog;
  mode: "local" | "instance";
}

import type { EcbRate } from "../../domain/fx/rates.types";
import type {
  Account, BalanceSnapshot, ColumnMapping, ImportOutcome, ImportPlan, ImportFile, Statement, Transaction, TransactionPatch,
} from "../../domain/statements/statements.types";
import type { RepositoryKind } from "./statementsRepository.types";

export type StatementsStatus = "idle" | "loading" | "ready" | "error";

export interface DateRange {
  from: string;
  to: string;
}

export interface StatementsState {
  status: StatementsStatus;
  loadedFor: string | null;
  error: string | null;
  repositoryKind: RepositoryKind | null;
  accounts: Account[];
  statements: Statement[];
  transactions: Transaction[];
  balances: BalanceSnapshot[];
  mappings: ColumnMapping[];
  rates: EcbRate[];
  ratesRange: DateRange | null;
}

export interface StatementsActions {
  ensureLoaded(): Promise<void>;
  reload(): Promise<void>;
  reset(): void;
  ensureRates(from: string, to: string): Promise<void>;
  saveAccount(account: Account): Promise<Account>;
  removeAccount(id: string): Promise<boolean>;
  saveMapping(mapping: ColumnMapping): Promise<ColumnMapping>;
  commitImport(plan: ImportPlan, file: ImportFile | null): Promise<ImportOutcome>;
  patchTransactions(patches: TransactionPatch[]): Promise<void>;
  pairTransfer(aId: string, bId: string): Promise<void>;
  unpairTransfer(pairId: string): Promise<void>;
}

export type StatementsStore = StatementsState & StatementsActions;

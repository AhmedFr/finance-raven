import type { EcbRate } from "../../domain/fx/rates.types";
import type {
  Account,
  BalanceSnapshot,
  ColumnMapping,
  ImportBatch,
  ImportOutcome,
  Statement,
  StatementsData,
  Transaction,
  TransactionPatch,
} from "../../domain/statements/statements.types";

export type RepositoryKind = "local" | "instance";

export interface StatementsRepository {
  kind: RepositoryKind;
  listAccounts(): Promise<Account[]>;
  saveAccount(account: Account): Promise<Account>;
  removeAccount(id: string): Promise<boolean>;
  listStatements(): Promise<Statement[]>;
  listTransactions(): Promise<Transaction[]>;
  listBalances(): Promise<BalanceSnapshot[]>;
  commitImport(batch: ImportBatch): Promise<ImportOutcome>;
  patchTransactions(patches: TransactionPatch[]): Promise<void>;
  listMappings(): Promise<ColumnMapping[]>;
  saveMapping(mapping: ColumnMapping): Promise<ColumnMapping>;
  listRates(from: string, to: string): Promise<EcbRate[]>;
  exportAll(): Promise<StatementsData>;
  replaceAll(data: StatementsData): Promise<void>;
}

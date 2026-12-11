import type { Currency } from "../model.types";
import type { RateLookup } from "../fx/rates.types";

export type AccountScope = "pro" | "perso";
export type AccountKind = "courant" | "epargne" | "investissement";
export type BalanceSource = "releve" | "saisie";

export interface OpeningBalance {
  date: string;
  amount: number;
}

export interface Account {
  id: string;
  bank: string;
  label: string;
  currency: Currency;
  scope: AccountScope;
  kind: AccountKind;
  openingBalance: OpeningBalance | null;
}

export type ReaderId =
  | "wise"
  | "revolut"
  | "lcl-csv"
  | "lcl-ofx"
  | "lcl-pdf"
  | "trade-republic-pdf"
  | "indy"
  | "ofx"
  | "csv-mapping";

export interface Statement {
  id: string;
  accountId: string;
  readerId: ReaderId;
  fileName: string;
  sha256: string;
  periodStart: string;
  periodEnd: string;
  importedAt: string;
  transactionCount: number;
  hasFile: boolean;
}

export interface Transaction {
  id: string;
  accountId: string;
  statementId: string | null;
  date: string;
  amount: number;
  currency: Currency;
  rawLabel: string;
  counterparty: string | null;
  fingerprint: string;
  categoryId: string | null;
  categoryRuleId: string | null;
  transferPairId: string | null;
  entryId: string | null;
  taxPaymentRef: string | null;
  expenseRef: string | null;
}

export type TransactionLinks = Pick<Transaction, "categoryId" | "categoryRuleId" | "transferPairId" | "entryId" | "taxPaymentRef" | "expenseRef">;

export interface TransactionPatch {
  id: string;
  patch: Partial<TransactionLinks>;
}

export interface BalanceSnapshot {
  id: string;
  accountId: string;
  statementId: string | null;
  date: string;
  amount: number;
  source: BalanceSource;
}

export type CsvDelimiter = ";" | "," | "\t";
export type TextEncodingId = "utf-8" | "windows-1252";
export type DecimalSeparator = "," | ".";
export type DateFormat = "DD/MM/YYYY" | "DD-MM-YYYY" | "DD.MM.YYYY" | "YYYY-MM-DD" | "MM/DD/YYYY";

export interface MappingColumns {
  date: string;
  amount: string | null;
  debit: string | null;
  credit: string | null;
  label: string;
  counterparty: string | null;
  balance: string | null;
  currency: string | null;
}

export interface ColumnMapping {
  id: string;
  bank: string;
  delimiter: CsvDelimiter;
  encoding: TextEncodingId;
  decimal: DecimalSeparator;
  dateFormat: DateFormat;
  columns: MappingColumns;
  defaultCurrency: Currency;
  updatedAt: string;
}

export interface StatementsData {
  accounts: Account[];
  statements: Statement[];
  transactions: Transaction[];
  balances: BalanceSnapshot[];
  mappings: ColumnMapping[];
}

export interface ReaderSource {
  title: string;
  url: string;
  checkedOn: string;
}

export interface ReaderInfo {
  id: ReaderId;
  bank: string;
  label: string;
  format: "csv" | "ofx" | "pdf";
  source: ReaderSource;
  verified: boolean;
}

export interface ParsedRow {
  date: string;
  amount: number;
  currency: Currency;
  rawLabel: string;
  counterparty: string | null;
  balanceAfter: number | null;
}

export interface EndBalance {
  date: string;
  amount: number;
}

export interface ReadSuccess {
  ok: true;
  readerId: ReaderId;
  bank: string;
  rows: ParsedRow[];
  endBalances: Partial<Record<Currency, EndBalance>>;
  periodStart: string;
  periodEnd: string;
  warnings: string[];
}

export type ReadFailureReason = "unknown_format" | "unreadable" | "empty" | "unsupported_currency" | "invalid_mapping";

export interface ReadFailure {
  ok: false;
  reason: ReadFailureReason;
  message: string;
  headers: string[];
  sample: string[][];
}

export type ReadResult = ReadSuccess | ReadFailure;

export interface ReadInput {
  bytes: Uint8Array;
  fileName: string;
  mapping: ColumnMapping | null;
}

export interface TransferLink {
  transactionId: string;
  transferPairId: string;
}

export interface ImportCandidate {
  row: ParsedRow;
  fingerprint: string;
  duplicate: boolean;
}

export interface ImportPlan {
  statement: Statement;
  candidates: ImportCandidate[];
  newTransactions: Transaction[];
  duplicateCount: number;
  transferLinks: TransferLink[];
  transferCount: number;
  balances: BalanceSnapshot[];
}

export interface ImportFile {
  bytes: Uint8Array;
  mime: string;
}

export interface ImportBatch {
  statement: Statement;
  transactions: Transaction[];
  balances: BalanceSnapshot[];
  transferLinks: TransferLink[];
  file: ImportFile | null;
}

export interface ImportOutcome {
  inserted: number;
  skipped: number;
}

export interface PlanImportInput {
  account: Account;
  rows: ParsedRow[];
  endBalance: EndBalance | null;
  fileName: string;
  sha256: string;
  readerId: ReaderId;
  existing: Transaction[];
  rates: RateLookup;
  importedAt: string;
  newId: () => string;
}

export interface TransferDetection {
  transactions: Transaction[];
  transferLinks: TransferLink[];
  pairCount: number;
}

export interface AccountBalance {
  amount: number;
  date: string;
  source: "releve" | "calcul";
}

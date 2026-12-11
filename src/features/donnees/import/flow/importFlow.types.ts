import type { Currency } from "../../../../domain/model.types";
import type { Account, AccountScope, EndBalance, ImportPlan, ParsedRow, ReadSuccess } from "../../../../domain/statements/statements.types";

export interface LoadedFile {
  name: string;
  bytes: Uint8Array;
  sha256: string;
  mime: string;
}

export interface ImportGroup {
  currency: Currency;
  rows: ParsedRow[];
  endBalance: EndBalance | null;
}

export interface GroupChoice {
  mode: "existing" | "new";
  accountId: string;
  newId: string;
  label: string;
  scope: AccountScope;
}

export interface ReadyFile {
  file: LoadedFile;
  result: ReadSuccess;
}

export interface FailedFile {
  fileName: string;
  message: string;
}

export interface TargetBucket {
  key: string;
  bank: string;
  currency: Currency;
  fileCount: number;
}

export interface PlannedGroup {
  group: ImportGroup;
  account: Account;
  isNew: boolean;
  plan: ImportPlan;
}

export interface PlannedBatchItem {
  readyFile: ReadyFile;
  group: ImportGroup;
  account: Account;
  isNew: boolean;
  plan: ImportPlan;
}

export interface PlannedTarget {
  bucket: TargetBucket;
  account: Account;
  isNew: boolean;
  items: PlannedBatchItem[];
  summaryPlan: ImportPlan;
}

export interface ImportTotals {
  files?: number;
  inserted: number;
  duplicates: number;
  transfers: number;
}

export interface ReadingProgress {
  done: number;
  total: number;
}

export type ImportState =
  | { step: "idle"; error: string | null }
  | { step: "reading"; progress: ReadingProgress }
  | {
      step: "mapping";
      file: LoadedFile;
      message: string | null;
      remainingMapping: LoadedFile[];
      readyFiles: ReadyFile[];
      failedFiles: FailedFile[];
    }
  | {
      step: "ready";
      files: ReadyFile[];
      failedFiles: FailedFile[];
      buckets: TargetBucket[];
      choices: GroupChoice[];
      importedAt: string;
      error: string | null;
      committing: ReadingProgress | null;
    }
  | { step: "summary"; totals: ImportTotals; failedFiles?: FailedFile[] };

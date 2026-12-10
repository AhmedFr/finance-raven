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

export interface PlannedGroup {
  group: ImportGroup;
  account: Account;
  isNew: boolean;
  plan: ImportPlan;
}

export interface ImportTotals {
  inserted: number;
  duplicates: number;
  transfers: number;
}

export type ImportState =
  | { step: "idle"; error: string | null }
  | { step: "reading" }
  | { step: "mapping"; file: LoadedFile; message: string | null }
  | { step: "ready"; file: LoadedFile; result: ReadSuccess; choices: GroupChoice[]; importedAt: string; error: string | null }
  | { step: "committing" }
  | { step: "summary"; totals: ImportTotals };

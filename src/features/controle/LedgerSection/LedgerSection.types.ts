import type { Entry, Source } from "../../../domain/model.types";
import type { Ledger } from "../../../domain/ledger/ledger.types";
import type { Account, Transaction } from "../../../domain/statements/statements.types";

export interface LedgerSectionProps {
  ledger: Ledger;
  entries: Entry[];
  sources: Source[];
  accounts: Account[];
  transactions: Transaction[];
}

export type LedgerYear = number | "all";

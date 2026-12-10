import type { Entry, Source } from "../../../domain/model.types";
import type { Ledger } from "../../../domain/ledger/ledger.types";
import type { Declaration } from "../../../domain/control/control.types";
import type { JournalLog } from "../../../domain/journal/journal.types";
import type { Account, Transaction } from "../../../domain/statements/statements.types";

export interface ControlCsvInput {
  today: string;
  ledger: Ledger;
  entries: Entry[];
  sources: Source[];
  accounts: Account[];
  transactions: Transaction[];
  declarations: Declaration[];
  journal: JournalLog;
}

export interface ControlCsvFile {
  filename: string;
  content: string;
}

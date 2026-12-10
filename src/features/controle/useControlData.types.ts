import type { Entry, PaidFlags, Profile, Source } from "../../domain/model.types";
import type { Ledger } from "../../domain/ledger/ledger.types";
import type { ControlPoint, Declaration } from "../../domain/control/control.types";
import type { JournalLog } from "../../domain/journal/journal.types";
import type { Account, Statement, Transaction } from "../../domain/statements/statements.types";
import type { AppMode } from "../../instance/status/instanceStatus.types";

export interface ControlModel {
  today: string;
  mode: AppMode;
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
  points: ControlPoint[];
}

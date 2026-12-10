import type { Account, Statement } from "../statements/statements.types";
import { fromMonthIndex, monthIndexOfIso, toIso } from "../dates/dates";

export interface MissingStatement {
  accountId: string;
  bank: string;
  label: string;
  month: string;
}

export function missingStatements(accounts: Account[], statements: Statement[], today: string): MissingStatement[] {
  const { y, m } = fromMonthIndex(monthIndexOfIso(today) - 1);
  const start = toIso(y, m, 1);
  const month = start.slice(0, 7);
  return accounts
    .filter((a) => !statements.some((s) => s.accountId === a.id && s.periodEnd >= start))
    .map((a) => ({ accountId: a.id, bank: a.bank, label: a.label, month }));
}

import type { Account, Transaction } from "../statements/statements.types";
import type { AutoShare } from "./budget.types";
import { monthOf } from "./months";
import { indexAccounts, isPersonal } from "./personal";

export function autoCategorizedShare(transactions: readonly Transaction[], accounts: readonly Account[], month: string): AutoShare {
  const byId = indexAccounts(accounts);
  const own = transactions.filter((t) => monthOf(t.date) === month && isPersonal(t, byId));
  const auto = own.filter((t) => t.categoryId !== null && t.categoryRuleId !== null).length;
  const manual = own.filter((t) => t.categoryId !== null && t.categoryRuleId === null).length;
  const uncategorized = own.filter((t) => t.categoryId === null).length;
  return { month, total: own.length, auto, manual, uncategorized, share: own.length === 0 ? null : auto / own.length };
}

import { parseIso } from "../dates/dates";
import { purchaseEur } from "../expenses/purchases";
import { subscriptionMonthCharge } from "../expenses/subscriptions";
import type { ExpensesData, FxToEur } from "../expenses/expenses.types";
import type { Transaction } from "../statements/statements.types";
import { monthOf } from "../budget/months";
import type { UnlinkedExpense } from "./expenseLinks.types";
import { linkedPurchaseIds, paidSubscriptionIds } from "./links";

export function unlinkedExpenses(month: string, expenses: ExpensesData, transactions: readonly Transaction[], fx: FxToEur): UnlinkedExpense[] {
  const linked = linkedPurchaseIds(transactions);
  const paid = paidSubscriptionIds(transactions, month);
  const { y, m } = parseIso(`${month}-01`);
  const purchases = expenses.purchases
    .filter((p) => p.scope === "perso" && monthOf(p.date) === month && !linked.has(p.id))
    .map((p): UnlinkedExpense => ({ kind: "purchase", targetId: p.id, label: p.label, scope: p.scope, eur: purchaseEur(p, fx) }));
  const subscriptions = expenses.subscriptions
    .filter((s) => s.scope === "perso" && !paid.has(s.id))
    .map((s): UnlinkedExpense => ({ kind: "subscription", targetId: s.id, label: s.label, scope: s.scope, eur: subscriptionMonthCharge(s, y, m, fx) }))
    .filter((u) => u.eur > 0);
  return [...purchases, ...subscriptions];
}

import type { FxToEur, Purchase } from "../../domain/expenses/expenses.types";
import { purchaseEur } from "../../domain/expenses/purchases";
import { monthIndexOfIso } from "../../domain/dates/dates";
import { formatMonth } from "../../domain/format/format";

export interface PurchaseGroup {
  monthIndex: number;
  label: string;
  total: number;
  purchases: Purchase[];
}

const newestFirst = (a: Purchase, b: Purchase) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id);

export function groupPurchasesByMonth(purchases: Purchase[], fx: FxToEur): PurchaseGroup[] {
  const groups = new Map<number, PurchaseGroup>();
  for (const p of [...purchases].sort(newestFirst)) {
    const i = monthIndexOfIso(p.date);
    const g = groups.get(i) ?? { monthIndex: i, label: formatMonth(i), total: 0, purchases: [] };
    g.purchases.push(p);
    g.total += purchaseEur(p, fx);
    groups.set(i, g);
  }
  return [...groups.values()].sort((a, b) => b.monthIndex - a.monthIndex);
}

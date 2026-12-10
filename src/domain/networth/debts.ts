import type { NetWorthDebt, TaxesDue } from "./networth.types";
import type { KeepAside } from "../summary/summary.types";
import { fromCents, toCents } from "../caisses/cents";

export function debtRemainingAt(debt: NetWorthDebt, date: string): number {
  if (debt.startDate > date) return 0;
  const repaid = debt.repayments.reduce((sum, r) => (r.date <= date ? sum + toCents(r.amount) : sum), 0);
  return fromCents(Math.max(0, toCents(debt.amount) - repaid));
}

export function taxesDueFrom(keep: KeepAside): TaxesDue {
  const urssaf = fromCents(toCents(keep.urssaf));
  const ir = fromCents(toCents(keep.ir));
  const cfe = fromCents(toCents(keep.cfe));
  return { urssaf, ir, cfe, total: fromCents(toCents(urssaf) + toCents(ir) + toCents(cfe)) };
}

export function debtsTotalAt(debts: NetWorthDebt[], date: string): number {
  return fromCents(debts.reduce((sum, d) => sum + toCents(debtRemainingAt(d, date)), 0));
}

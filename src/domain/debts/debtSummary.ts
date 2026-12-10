import { addDaysIso } from "../dates/dates";
import { addMonths, monthOf } from "../budget/months";
import type { Debt, DebtSummary } from "./debts.types";

const PACE_WINDOW_DAYS = 90;
const PACE_WINDOW_MONTHS = 3;
const EPSILON = 1e-9;

export const debtRepaid = (debt: Debt): number => debt.repayments.reduce((sum, r) => sum + r.amount, 0);

function paceAt(debt: Debt, asOf: string): number | null {
  const since = addDaysIso(asOf, -PACE_WINDOW_DAYS);
  const recent = debt.repayments.filter((r) => r.date > since && r.date <= asOf).reduce((sum, r) => sum + r.amount, 0);
  return recent > 0 ? recent / PACE_WINDOW_MONTHS : (debt.schedule?.monthlyAmount ?? null);
}

export function debtSummary(debt: Debt, asOf: string): DebtSummary {
  const repaid = debtRepaid(debt);
  const remaining = Math.max(0, debt.amount - repaid);
  const settled = remaining === 0;
  const pace = paceAt(debt, asOf);
  const projectedEnd = settled || pace === null || pace <= 0 ? null : addMonths(monthOf(asOf), Math.ceil(remaining / pace - EPSILON));
  return {
    debtId: debt.id,
    repaid,
    remaining,
    progress: Math.min(1, repaid / debt.amount),
    pace,
    projectedEnd,
    settled,
  };
}

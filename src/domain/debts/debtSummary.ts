import { addDaysIso } from "../dates/dates";
import { addMonths, monthOf } from "../budget/months";
import type { Debt, DebtSummary } from "./debts.types";

const PACE_WINDOW_DAYS = 90;
const PACE_WINDOW_MONTHS = 3;
const EPSILON = 1e-9;

const CENT_EPSILON = 0.005;

const toCents = (value: number): number => Math.round(value * 100) / 100;

export const debtRepaid = (debt: Debt): number => toCents(debt.repayments.reduce((sum, r) => sum + r.amount, 0));

export function debtRemaining(debt: Debt): number {
  const remaining = toCents(debt.amount - debtRepaid(debt));
  return remaining < CENT_EPSILON ? 0 : remaining;
}

function paceAt(debt: Debt, asOf: string): number | null {
  const since = addDaysIso(asOf, -PACE_WINDOW_DAYS);
  const recent = debt.repayments.filter((r) => r.date > since && r.date <= asOf).reduce((sum, r) => sum + r.amount, 0);
  return recent > 0 ? recent / PACE_WINDOW_MONTHS : (debt.schedule?.monthlyAmount ?? null);
}

export function debtSummary(debt: Debt, asOf: string): DebtSummary {
  const repaid = debtRepaid(debt);
  const remaining = debtRemaining(debt);
  const settled = remaining === 0;
  const pace = paceAt(debt, asOf);
  const projectedEnd = settled || pace === null || pace <= 0 ? null : addMonths(monthOf(asOf), Math.ceil(remaining / pace - EPSILON));
  return {
    debtId: debt.id,
    repaid,
    remaining,
    progress: debt.amount > 0 ? Math.min(1, repaid / debt.amount) : settled ? 1 : 0,
    pace,
    projectedEnd,
    settled,
  };
}

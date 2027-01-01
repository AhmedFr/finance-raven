import type { PlanGoal, PlanMonth, PlanMonthState } from "../../../domain/plan/plan.types";
import type { FxCase } from "../../../domain/fx/quotes.types";
import { fromMonthIndex, monthIndex } from "../../../domain/dates/dates";
import { formatEur, formatPct } from "../../../domain/format/format";
import { MONTH_NAMES } from "../../../domain/dates/monthNames";

export const STATE_LABELS: Record<PlanMonthState, string> = { past: "Réel", current: "En cours", future: "Estimé" };
export const LIVING_LABELS = { real: "réel", budget: "budget" } as const;

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const monthNumber = (month: PlanMonth) => fromMonthIndex(month.monthIndex).m;
export const monthTitle = (month: PlanMonth) => capitalize(MONTH_NAMES[monthNumber(month) - 1]);

export const formatAdded = (amount: number) => (Math.round(amount) > 0 ? `+${formatEur(amount)}` : formatEur(amount));

export const showsUnallocated = (months: PlanMonth[], envelopeCount: number, hasSplit: boolean) =>
  hasSplit && envelopeCount > 0 && months.some((month) => Math.round(month.unallocated) !== 0);

export const upcomingReceipts = (month: PlanMonth) => month.receipts.planned + month.receipts.projected;

export function goalStatus(goal: PlanGoal, year: number): string {
  const index = goal.reachedMonthIndex;
  const when = index === null ? null : `${MONTH_NAMES[fromMonthIndex(index).m - 1]} ${fromMonthIndex(index).y}`;
  if (goal.alreadyReached || (index !== null && index < monthIndex(year, 1))) {
    return when ? `Déjà atteint, depuis ${when}` : `Déjà atteint avant ${year}`;
  }
  return when ? `Atteint en ${when}` : "Pas cette année";
}

export function fxCaseLabel({ factor }: Pick<FxCase, "factor">): string {
  if (factor === 1) return "Au taux actuel";
  const change = formatPct(Math.round(Math.abs(factor - 1) * 100) / 100);
  return `Tes devises valent ${change} de ${factor < 1 ? "moins" : "plus"}`;
}

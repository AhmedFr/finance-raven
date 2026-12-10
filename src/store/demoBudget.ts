import type { BudgetData } from "../domain/budget/budget.types";
import type { DebtRepayment } from "../domain/debts/debts.types";
import { fromMonthIndex, monthIndex, parseIso, toIso } from "../domain/dates/dates";
import { defaultBudgetData } from "./defaults";

const DEMO_TARGETS: Record<string, number> = { courses: 400, restaurants: 150, loisirs: 100, maison: 900 };
const MONTHLY = 150;

function demoRepayments(today: string, startYear: number): DebtRepayment[] {
  const { y, m } = parseIso(today);
  const out: DebtRepayment[] = [];
  for (let i = monthIndex(startYear, 2); i < monthIndex(y, m); i++) {
    const ym = fromMonthIndex(i);
    out.push({ id: `demo-repayment-${ym.y}-${ym.m}`, date: toIso(ym.y, ym.m, 5), amount: MONTHLY, transactionId: null });
  }
  return out;
}

export function buildDemoBudget(today: string): BudgetData {
  const { y } = parseIso(today);
  const base = defaultBudgetData();
  return {
    ...base,
    categories: base.categories.map((c) => (c.id in DEMO_TARGETS ? { ...c, monthlyTarget: DEMO_TARGETS[c.id] } : c)),
    debts: [
      {
        id: "demo-debt-student",
        creditor: "Prêt étudiant",
        amount: 6000,
        startDate: toIso(y - 2, 1, 1),
        schedule: { monthlyAmount: MONTHLY, firstDueDate: toIso(y - 2, 2, 5) },
        repayments: demoRepayments(today, y - 2),
      },
    ],
  };
}

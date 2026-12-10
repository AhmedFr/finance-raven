import type { Transaction } from "../statements/statements.types";
import type { BudgetInput, BudgetLine, BudgetMonth, Category, UncategorizedItem } from "./budget.types";
import { BUDGET_AVG_WINDOWS, NO_CATEGORY_LABEL } from "./budget.constants";
import { monthBounds, previousMonths } from "./months";
import { figuresTotal, monthFigures } from "./monthFigures";
import { indexAccounts, isPersonal } from "./personal";
import { toEur } from "../fx/convert";

interface Average {
  covered: number;
  byCategory: Map<string, number>;
  total: number;
}

const monthKey = (tx: Transaction): string => tx.date.slice(0, 7);

function windowAverage(personal: readonly Transaction[], months: string[], lookup: BudgetInput["lookup"]): Average {
  const byCategory = new Map<string, number>();
  let total = 0;
  let covered = 0;
  for (const month of months) {
    const figures = monthFigures(personal.filter((t) => monthKey(t) === month), lookup);
    if (!figures.hasTransactions) continue;
    covered += 1;
    total += figuresTotal(figures);
    for (const [id, v] of figures.byCategory) byCategory.set(id, (byCategory.get(id) ?? 0) + v.actual);
  }
  return { covered, byCategory, total };
}

const averageOf = (sum: number, covered: number): number | null => (covered === 0 ? null : sum / covered);

function fallbackTotalTarget(categories: readonly Category[]): number | null {
  const targets = categories.filter((c) => !c.archived && c.scope === "perso" && c.monthlyTarget !== null);
  return targets.length === 0 ? null : targets.reduce((sum, c) => sum + (c.monthlyTarget ?? 0), 0);
}

function lineCategories(categories: readonly Category[], used: Iterable<string>): Category[] {
  const byId = new Map(categories.map((c) => [c.id, c]));
  const list = categories.filter((c) => !c.archived && c.scope === "perso");
  const present = new Set(list.map((c) => c.id));
  for (const id of used) {
    if (present.has(id)) continue;
    present.add(id);
    list.push(byId.get(id) ?? { id, label: NO_CATEGORY_LABEL, scope: "perso", monthlyTarget: null, archived: false });
  }
  return list;
}

export function budgetMonth(input: BudgetInput): BudgetMonth {
  const { month, categories, lookup } = input;
  const accountsById = indexAccounts(input.accounts);
  const personal = input.transactions.filter((t) => isPersonal(t, accountsById));
  const { from, to } = monthBounds(month);
  const inMonth = personal.filter((t) => t.date >= from && t.date <= to);
  const figures = monthFigures(inMonth, lookup);
  const [short, long] = BUDGET_AVG_WINDOWS;
  const avg3 = windowAverage(personal, previousMonths(month, short), lookup);
  const avg12 = windowAverage(personal, previousMonths(month, long), lookup);

  const lines: BudgetLine[] = lineCategories(categories, figures.byCategory.keys()).map((c) => ({
    categoryId: c.id,
    label: c.label,
    scope: c.scope,
    archived: c.archived,
    actual: figures.byCategory.get(c.id)?.actual ?? 0,
    target: c.monthlyTarget,
    avg3: averageOf(avg3.byCategory.get(c.id) ?? 0, avg3.covered),
    avg12: averageOf(avg12.byCategory.get(c.id) ?? 0, avg12.covered),
    count: figures.byCategory.get(c.id)?.count ?? 0,
  }));
  lines.sort((a, b) => b.actual - a.actual || a.label.localeCompare(b.label, "fr"));

  const uncategorized: UncategorizedItem[] = inMonth
    .filter((t) => t.categoryId === null)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .map((transaction) => ({ transaction, eur: toEur(transaction.amount, transaction.currency, transaction.date, lookup) }));

  return {
    month,
    lines,
    total: figuresTotal(figures),
    totalTarget: input.totalTarget ?? fallbackTotalTarget(categories),
    totalAvg3: averageOf(avg3.total, avg3.covered),
    totalAvg12: averageOf(avg12.total, avg12.covered),
    uncategorized,
    uncategorizedOutflow: figures.uncategorizedOutflow,
    unconverted: figures.unconverted,
  };
}

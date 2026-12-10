import type { ExpensesData, FxToEur, ProExpensesLine } from "./expenses.types";
import { proExpensesForYear } from "./proExpenses";

export const proExpensesLines = (data: ExpensesData, years: number[], currentYear: number, fx: FxToEur): ProExpensesLine[] =>
  years
    .map((year) => proExpensesForYear(data, year, fx))
    .filter((line) => line.total > 0)
    .map((line) => ({ ...line, projected: line.year > currentYear && line.subscriptions > 0 }));

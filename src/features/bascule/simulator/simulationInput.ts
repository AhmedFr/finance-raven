import { getRates } from "../../../domain/rules/rules";
import { proExpensesForYear } from "../../../domain/expenses/proExpenses";
import type { ProExpensesYear } from "../../../domain/expenses/expenses.types";
import type { SimulationInput } from "../../../domain/statuses/statuses.types";
import type { BasculeModel } from "../useBasculeModel.types";

const DEFAULT_SHARE = 0.5;

const toCents = (n: number): number => Math.round(n * 100) / 100;

export interface DefaultCharges {
  manual: number;
  pro: ProExpensesYear;
  total: number;
}

export type SimulationModel = Pick<BasculeModel, "bascule" | "calendar" | "profile" | "expenses">;

export function defaultCharges(model: SimulationModel, year: number): DefaultCharges {
  const manual = model.bascule.charges.filter((c) => c.year === year).reduce((sum, c) => sum + c.amount, 0);
  const raw = proExpensesForYear(model.expenses, year, model.profile.fxToEur);
  const pro = { ...raw, purchases: toCents(raw.purchases), subscriptions: toCents(raw.subscriptions), total: toCents(raw.total) };
  return { manual, pro, total: Math.round(manual) + Math.round(pro.total) };
}

export function buildSimulationInput(model: SimulationModel, year: number): SimulationInput {
  const { bascule, calendar, profile } = model;
  const scenario = bascule.scenarios.find((s) => s.year === year);
  const calendarRevenue = calendar.years.find((y) => y.year === year)?.caTotal ?? 0;
  return {
    year,
    revenue: scenario?.revenueOverride ?? calendarRevenue,
    annualCharges: scenario?.annualCharges ?? defaultCharges(model, year).total,
    salaryShare: scenario?.salaryShare ?? DEFAULT_SHARE,
    dividendShare: scenario?.dividendShare ?? DEFAULT_SHARE,
    fiscalParts: scenario?.fiscalParts ?? profile.fiscalParts,
    otherHouseholdIncome: scenario?.otherHouseholdIncome ?? profile.otherIncomeByYear[String(year)] ?? 0,
    microActivity: profile.activity,
    microTax: profile.versementLiberatoire ? "vfl" : "bareme",
    vflRate: getRates(profile).vflRate,
  };
}

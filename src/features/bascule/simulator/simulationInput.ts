import type { SimulationInput } from "../../../domain/statuses/statuses.types";
import type { BasculeModel } from "../useBasculeModel.types";

const DEFAULT_SHARE = 0.5;

export function buildSimulationInput(model: BasculeModel, year: number): SimulationInput {
  const { bascule, calendar, profile } = model;
  const scenario = bascule.scenarios.find((s) => s.year === year);
  const calendarRevenue = calendar.years.find((y) => y.year === year)?.caTotal ?? 0;
  const calendarCharges = bascule.charges.filter((c) => c.year === year).reduce((sum, c) => sum + c.amount, 0);
  return {
    year,
    revenue: scenario?.revenueOverride ?? calendarRevenue,
    annualCharges: scenario?.annualCharges ?? calendarCharges,
    salaryShare: scenario?.salaryShare ?? DEFAULT_SHARE,
    dividendShare: scenario?.dividendShare ?? DEFAULT_SHARE,
    fiscalParts: scenario?.fiscalParts ?? profile.fiscalParts,
    otherHouseholdIncome: scenario?.otherHouseholdIncome ?? profile.otherIncomeByYear[String(year)] ?? 0,
    microActivity: profile.activity,
  };
}

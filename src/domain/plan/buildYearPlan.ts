import { futureRun } from "../caisses/futureRun";
import { reserveEnvelope, sortEnvelopes } from "../caisses/sortEnvelopes";
import type { CaissesData } from "../caisses/caisses.types";
import { isRuleEmpty } from "../caisses/validateSplitRule";
import { monthIndex, monthIndexOfIso, yearOf } from "../dates/dates";
import type { ForecastReceipt } from "../forecast/forecast.types";
import { suggestReserve } from "../forecast/suggestReserve";
import { sumRevenue } from "../forecast/yearRevenue";
import { planCaisses } from "./planCaisses";
import { planGoals } from "./planGoals";
import { planTotals } from "./planTotals";
import type { PlanMonth, PlanMonthState, YearPlan, YearPlanInput } from "./plan.types";

function ruleReservePercent({ envelopes, rule }: CaissesData): number | null {
  const reserve = reserveEnvelope(envelopes);
  for (const step of rule.steps) {
    if (step.kind === "percent_of_gross" && step.envelopeId === reserve?.id) return step.percent;
  }
  return null;
}

export function buildYearPlan({ year, forecast, caisses, monthlyBudget, realLivingByMonth }: YearPlanInput): YearPlan {
  const { today, ledger } = forecast;
  const first = monthIndex(year, 1);
  const monthIndexes = Array.from({ length: 12 }, (_, i) => first + i);
  const currentMonth = monthIndexOfIso(today);
  const creationMonth = monthIndexOfIso(ledger.profile.creationDate);
  const stateOf = (index: number): PlanMonthState =>
    index < currentMonth ? "past" : index === currentMonth ? "current" : "future";

  const receipts: ForecastReceipt[][] = monthIndexes.map(() => []);
  for (const r of forecast.receipts) {
    if (yearOf(r.date) === year) receipts[monthIndexOfIso(r.date) - first].push(r);
  }

  const reserves = monthIndexes.map(() => 0);
  for (const entry of ledger.yearStats(year).entries) {
    const { urssaf, ir } = ledger.entryCalc(entry);
    reserves[monthIndexOfIso(entry.date) - first] += urssaf + ir;
  }

  const { run } = futureRun(forecast, caisses, `${year}-12-31`);
  const caisseMonths = planCaisses(caisses, run.steps, monthIndexes, stateOf);

  const months: PlanMonth[] = monthIndexes.map((index, i) => {
    const state = stateOf(index);
    const real = state === "past" ? realLivingByMonth[index] : undefined;
    const living: PlanMonth["living"] =
      real !== undefined
        ? { amount: real, basis: "real" }
        : { amount: index < creationMonth ? 0 : monthlyBudget, basis: "budget" };
    const revenue = sumRevenue(receipts[i]);
    return {
      monthIndex: index,
      state,
      receipts: revenue,
      reserve: reserves[i],
      living,
      remaining: revenue.total - reserves[i] - living.amount,
      ...caisseMonths[i],
    };
  });

  const envelopes = sortEnvelopes(caisses.envelopes);
  return {
    year,
    months,
    totals: planTotals(months),
    envelopes,
    goals: planGoals({ envelopes, allocations: caisses.allocations, run, year, today }),
    suggestion: suggestReserve(forecast, year),
    ruleReservePercent: ruleReservePercent(caisses),
    hasSplit: caisses.setupAt !== null && !isRuleEmpty(caisses.rule),
    empty: receipts.every((list) => list.length === 0),
  };
}

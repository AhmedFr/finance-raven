import type { Forecast } from "../forecast/forecast.types";
import { envelopeBalances } from "./balances";
import type { CaissesData } from "./caisses.types";
import { runSplitRule } from "./runSplitRule";
import type { GoalForecast } from "./splitRun.types";

export function futureRun(forecast: Forecast, caisses: CaissesData, until: string): GoalForecast {
  const ahead = forecast.receipts.filter((r) => r.kind !== "received" && r.date >= forecast.today && r.date <= until);
  return {
    run: runSplitRule({
      receipts: ahead,
      rule: caisses.rule,
      envelopes: caisses.envelopes,
      balances: envelopeBalances(caisses.envelopes, caisses.allocations),
    }),
    hasProjections: ahead.some((r) => r.kind === "projected"),
    until,
  };
}

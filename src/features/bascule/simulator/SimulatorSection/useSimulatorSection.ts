import { useMemo, useState } from "react";
import type { ScenarioPatch } from "../../../../store/appStore.types";
import { useAppStore } from "../../../../store/appStore";
import { useBasculeModel } from "../../useBasculeModel";
import { buildSimulationInput, defaultCharges } from "../simulationInput";
import { calendarHint, chargesHint, defaultYear, distinctAssumptions } from "../simulatorFormat";
import { buildComparison } from "../../../../domain/statuses/comparison";
import { vflConditions } from "../../../../domain/statuses/vflConditions";
import { useBestSplits } from "../useBestSplits";
import { useStatusEngine } from "../useStatusEngine";

export const CALENDAR_SCENARIO: ScenarioPatch = {
  revenueOverride: null, annualCharges: null, salaryShare: 0.5, dividendShare: 0.5, fiscalParts: null, otherHouseholdIncome: null,
};

export function useSimulatorSection() {
  const model = useBasculeModel();
  const updateScenario = useAppStore((s) => s.updateScenario);
  const engine = useStatusEngine();
  const [chosen, setYear] = useState<number | null>(null);
  const year = chosen ?? defaultYear(model.years, model.today);

  const input = useMemo(() => buildSimulationInput(model, year), [model, year]);
  const results = useMemo(() => (engine ? engine.simulate(input) : null), [engine, input]);

  const micro = useMemo(
    () =>
      engine
        ? {
            micro_bareme: engine.simulateOption("micro", { ...input, microTax: "bareme" }),
            micro_vfl: engine.simulateOption("micro", { ...input, microTax: "vfl" }),
          }
        : null,
    [engine, input],
  );
  const splits = useBestSplits(engine, input);
  const vfl = vflConditions({ year, parts: input.fiscalParts, creationDate: model.profile.creationDate, today: model.today });
  const comparison = buildComparison({
    results: {
      ...micro,
      ei_reel: results?.find((r) => r.option === "ei_reel"),
      eurl_is: splits.eurl_is?.result,
      sasu_is: splits.sasu_is?.result,
    },
    currentMicro: input.microTax,
    outOfMicro: model.calendar.years.find((y) => y.year === year)?.status === "out_of_micro",
    vflDeadlinePassed: vfl.passed,
  });

  return {
    comparison,
    splits,
    vfl,
    years: model.years,
    year,
    setYear,
    input,
    results,
    assumptions: results ? distinctAssumptions(results) : [],
    revenueHint: calendarHint(model.calendar.years.find((y) => y.year === year)),
    chargesHint: chargesHint(defaultCharges(model, year)),
    patch: (patch: ScenarioPatch) => updateScenario(year, patch),
    reset: () => updateScenario(year, CALENDAR_SCENARIO),
  };
}

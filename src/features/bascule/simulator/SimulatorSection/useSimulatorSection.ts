import { useMemo, useState } from "react";
import type { ScenarioPatch } from "../../../../store/appStore.types";
import { useAppStore } from "../../../../store/appStore";
import { useBasculeModel } from "../../useBasculeModel";
import { buildSimulationInput, defaultCharges } from "../simulationInput";
import { bestOption, calendarHint, chargesHint, defaultYear, distinctAssumptions } from "../simulatorFormat";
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

  return {
    years: model.years,
    year,
    setYear,
    input,
    results,
    best: results ? bestOption(results) : null,
    assumptions: results ? distinctAssumptions(results) : [],
    revenueHint: calendarHint(model.calendar.years.find((y) => y.year === year)),
    chargesHint: chargesHint(defaultCharges(model, year)),
    patch: (patch: ScenarioPatch) => updateScenario(year, patch),
    reset: () => updateScenario(year, CALENDAR_SCENARIO),
  };
}

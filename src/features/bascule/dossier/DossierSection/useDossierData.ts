import { useMemo, useState } from "react";
import { caBreakdown, caTotalOfYear } from "../../../../domain/dossier/caBreakdown";
import { buildSituation } from "../../../../domain/dossier/situation";
import type { DossierCsvInput } from "../../../../domain/dossier/dossier.types";
import { yearOf } from "../../../../domain/dates/dates";
import { buildSimulationInput } from "../../simulator/simulationInput";
import { useStatusEngine } from "../../simulator/useStatusEngine";
import { useBasculeModel } from "../../useBasculeModel";

export function useDossierData() {
  const model = useBasculeModel();
  const engine = useStatusEngine();
  const currentYear = yearOf(model.today);
  const [pickedYear, setYear] = useState<number | null>(null);
  const year = pickedYear !== null && model.years.includes(pickedYear) ? pickedYear : model.years.includes(currentYear) ? currentYear : model.years[0];

  const caRows = useMemo(
    () => caBreakdown({ entries: model.entries, receipts: model.receipts, sources: model.sources, profile: model.profile }),
    [model.entries, model.receipts, model.sources, model.profile],
  );
  const situation = useMemo(
    () => buildSituation(model.profile, model.bascule.activities, currentYear, caTotalOfYear(caRows, currentYear)),
    [model.profile, model.bascule.activities, currentYear, caRows],
  );
  const simulation = useMemo(() => {
    if (!engine) return null;
    const input = buildSimulationInput(model, year);
    return { input, results: engine.simulate(input) };
  }, [engine, model, year]);

  const csvInput: DossierCsvInput = {
    today: model.today, profile: model.profile, activities: model.bascule.activities, caRows, charges: model.bascule.charges,
    questions: model.bascule.questions, goals: model.bascule.goals, simulation,
  };
  return { model, year, setYear, currentYear, caRows, situation, simulation, csvInput };
}

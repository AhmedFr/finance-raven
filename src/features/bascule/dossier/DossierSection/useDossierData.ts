import { useMemo, useState } from "react";
import { caBreakdown } from "../../../../domain/dossier/caBreakdown";
import { buildSituation } from "../../../../domain/dossier/situation";
import type { DossierCsvInput } from "../../../../domain/dossier/dossier.types";
import { yearOf } from "../../../../domain/dates/dates";
import { proExpensesLines } from "../../../../domain/expenses/proExpensesLines";
import { useAppStore } from "../../../../store/appStore";
import { buildSimulationInput } from "../../simulator/simulationInput";
import { useStatusEngine } from "../../simulator/useStatusEngine";
import { useBasculeModel } from "../../useBasculeModel";

export function useDossierData() {
  const model = useBasculeModel();
  const engine = useStatusEngine();
  const categories = useAppStore((s) => s.budget.categories);
  const currentYear = yearOf(model.today);
  const [pickedYear, setYear] = useState<number | null>(null);
  const year = pickedYear !== null && model.years.includes(pickedYear) ? pickedYear : model.years.includes(currentYear) ? currentYear : model.years[0];

  const caRows = useMemo(
    () => caBreakdown({ entries: model.forecast.entries, receipts: model.receipts, sources: model.sources, profile: model.forecast.profile }),
    [model.forecast, model.receipts, model.sources],
  );
  const situation = useMemo(
    () => buildSituation(model.profile, model.bascule.activities, currentYear, model.entries),
    [model.profile, model.bascule.activities, currentYear, model.entries],
  );
  const simulation = useMemo(() => {
    if (!engine) return null;
    const input = buildSimulationInput(model, year);
    return { input, results: engine.simulate(input) };
  }, [engine, model, year]);

  const proExpenses = useMemo(
    () => proExpensesLines(model.expenses, model.years, currentYear, model.profile.fxToEur),
    [model.years, model.expenses, currentYear, model.profile.fxToEur],
  );

  const csvInput: DossierCsvInput = {
    today: model.today, profile: model.profile, activities: model.bascule.activities, entries: model.entries, caRows, charges: model.bascule.charges,
    expenses: model.expenses, categories, years: model.years,
    questions: model.bascule.questions, goals: model.bascule.goals, simulation,
  };
  return { model, year, setYear, currentYear, caRows, situation, simulation, proExpenses, csvInput };
}

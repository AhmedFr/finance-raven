import type { AppData, AppState } from "./appStore.types";

export function importedState(data: AppData, base: AppState, keepBudget = false): AppState {
  return {
    onboarded: true,
    profile: data.profile,
    sources: data.sources,
    entries: data.entries,
    paid: data.paid,
    bascule: data.bascule,
    expenses: data.expenses,
    caisses: data.caisses,
    patrimoine: data.patrimoine,
    budget: keepBudget ? base.budget : data.budget,
    control: data.control,
    ui: { year: null },
    lastExportAt: base.lastExportAt,
  };
}

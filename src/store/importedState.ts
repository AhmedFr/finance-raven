import type { AppData, AppState } from "./appStore.types";

export function importedState(data: AppData, base: AppState): AppState {
  return {
    onboarded: true,
    profile: data.profile,
    sources: data.sources,
    entries: data.entries,
    paid: data.paid,
    bascule: data.bascule,
    expenses: data.expenses,
    caisses: data.caisses,
    budget: data.budget,
    ui: { year: null },
    lastExportAt: base.lastExportAt,
  };
}

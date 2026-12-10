import { KEEP_NOTHING } from "../backup/importKeeps";
import type { ImportKeeps } from "../backup/importKeeps";
import type { AppData, AppState } from "./appStore.types";

export function importedState(data: AppData, base: AppState, keeps: ImportKeeps = KEEP_NOTHING): AppState {
  return {
    onboarded: true,
    profile: data.profile,
    sources: data.sources,
    entries: data.entries,
    paid: data.paid,
    bascule: data.bascule,
    expenses: data.expenses,
    caisses: data.caisses,
    patrimoine: keeps.patrimoine ? base.patrimoine : data.patrimoine,
    budget: keeps.budget ? base.budget : data.budget,
    control: data.control,
    guide: keeps.guide ? base.guide : data.guide,
    ui: { year: null },
    lastExportAt: base.lastExportAt,
  };
}

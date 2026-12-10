import type { StoreApi } from "zustand";
import type { AppActions, AppStore } from "./appStore.types";
import { withIntroHidden, withStepRestored, withStepSkipped } from "./guideOps";

type Set = StoreApi<AppStore>["setState"];
type GuideKeys = "skipGuideStep" | "restoreGuideStep" | "hideChecklist" | "showChecklist" | "setTourStatus" | "hideIntro" | "showAllIntros";

export function createGuideActions(set: Set): Pick<AppActions, GuideKeys> {
  return {
    skipGuideStep: (id) => set((s) => ({ guide: withStepSkipped(s.guide, id) })),
    restoreGuideStep: (id) => set((s) => ({ guide: withStepRestored(s.guide, id) })),
    hideChecklist: () => set((s) => ({ guide: { ...s.guide, checklistHidden: true } })),
    showChecklist: () => set((s) => ({ guide: { ...s.guide, checklistHidden: false } })),
    setTourStatus: (tour) => set((s) => ({ guide: { ...s.guide, tour } })),
    hideIntro: (pageId) => set((s) => ({ guide: withIntroHidden(s.guide, pageId) })),
    showAllIntros: () => set((s) => ({ guide: { ...s.guide, hiddenIntros: [] } })),
  };
}

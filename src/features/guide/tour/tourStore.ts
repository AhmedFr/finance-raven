import { create } from "zustand";
import { useAppStore } from "../../../store/appStore";
import type { TourStore } from "./tour.types";

export const useTourStore = create<TourStore>()((set) => ({
  active: false,
  index: 0,
  start: () => {
    useAppStore.getState().setTourStatus("done");
    set({ active: true, index: 0 });
  },
  setIndex: (index) => set({ index: Math.max(0, index) }),
  next: () => set((s) => ({ index: s.index + 1 })),
  prev: () => set((s) => ({ index: Math.max(0, s.index - 1) })),
  stop: () => set({ active: false, index: 0 }),
}));

import { create } from "zustand";

export interface GuideRequestStore {
  requestedAt: number | null;
  request: () => void;
  clear: () => void;
}

export const useGuideRequest = create<GuideRequestStore>()((set) => ({
  requestedAt: null,
  request: () => set({ requestedAt: Date.now() }),
  clear: () => set({ requestedAt: null }),
}));

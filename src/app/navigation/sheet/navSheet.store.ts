import { create } from "zustand";

export interface NavSheetStore {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const useNavSheet = create<NavSheetStore>()((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

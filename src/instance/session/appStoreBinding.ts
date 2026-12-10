import { createJSONStorage } from "zustand/middleware";
import { todayIso } from "../../domain/dates/dates";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import type { StoreBinding } from "./storeBinding.types";

export const appStoreBinding: StoreBinding = {
  setStorage: (storage) => useAppStore.persist.setOptions({ storage: createJSONStorage(() => storage) }),
  rehydrate: async () => {
    await useAppStore.persist.rehydrate();
  },
  reset: () => useAppStore.setState(initialState(todayIso())),
};

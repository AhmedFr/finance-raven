import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { appStorage } from "../../../store/safeStorage";
import { DEFAULT_SIDEBAR_PREFS, SIDEBAR_PREFS_KEY } from "./sidebarPrefs.constants";
import { readPrefs } from "./sidebarPrefs.merge";
import type { SidebarPrefs, SidebarPrefsStore } from "./sidebarPrefs.types";

const toggled = <T,>(list: T[], value: T): T[] => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

export const useSidebarPrefs = create<SidebarPrefsStore>()(
  persist(
    (set) => ({
      ...DEFAULT_SIDEBAR_PREFS,
      toggleCollapsed: () => set((s) => ({ collapsed: !s.collapsed })),
      setCollapsed: (collapsed) => set({ collapsed }),
      toggleGroup: (id) => set((s) => ({ closedGroups: toggled(s.closedGroups, id) })),
      toggleItem: (id) => set((s) => ({ openItems: toggled(s.openItems, id) })),
    }),
    {
      name: SIDEBAR_PREFS_KEY,
      storage: createJSONStorage(() => appStorage.storage),
      partialize: (s): SidebarPrefs => ({ collapsed: s.collapsed, closedGroups: s.closedGroups, openItems: s.openItems }),
      merge: (persisted, current) => ({ ...current, ...readPrefs(persisted) }),
    },
  ),
);

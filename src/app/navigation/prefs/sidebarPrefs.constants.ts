import type { SidebarPrefs } from "./sidebarPrefs.types";

export const SIDEBAR_PREFS_KEY = "finance-raven:sidebar";

export const DEFAULT_SIDEBAR_PREFS: SidebarPrefs = { collapsed: false, closedGroups: [], openItems: [] };

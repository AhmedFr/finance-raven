import type { NavSectionId } from "../navigation.types";

export interface SidebarPrefs {
  collapsed: boolean;
  closedGroups: NavSectionId[];
  openItems: string[];
}

export interface SidebarPrefsActions {
  toggleCollapsed: () => void;
  setCollapsed: (collapsed: boolean) => void;
  toggleGroup: (id: NavSectionId) => void;
  toggleItem: (id: string) => void;
}

export type SidebarPrefsStore = SidebarPrefs & SidebarPrefsActions;

import { DEFAULT_SIDEBAR_PREFS } from "./sidebarPrefs.constants";
import type { SidebarPrefs } from "./sidebarPrefs.types";

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];

export function readPrefs(persisted: unknown): SidebarPrefs {
  if (typeof persisted !== "object" || persisted === null) return DEFAULT_SIDEBAR_PREFS;
  const raw = persisted as Record<string, unknown>;
  return {
    collapsed: typeof raw.collapsed === "boolean" ? raw.collapsed : DEFAULT_SIDEBAR_PREFS.collapsed,
    closedGroups: strings(raw.closedGroups) as SidebarPrefs["closedGroups"],
    openItems: strings(raw.openItems),
  };
}

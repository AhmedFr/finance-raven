import type { LucideIcon } from "lucide-react";

export type NavSectionId = "overview" | "pro" | "perso" | "caisses" | "patrimoine" | "impots" | "donnees";
export type NavArea = NavSectionId | "footer";
export type NavBadgeId = "deadlinesOverdue" | "toClassify" | "toDistribute" | "controlTodo";
export type NavBadges = Record<NavBadgeId, number>;
export type NavBadgeTone = "neutral" | "crit";

export interface NavPage {
  to: string;
  label: string;
  match: "exact" | "prefix";
}

export interface NavItem extends NavPage {
  id: string;
  icon: LucideIcon;
  badge?: NavBadgeId;
  children?: NavPage[];
}

export interface NavSection {
  id: NavSectionId;
  label: string;
  icon: LucideIcon;
  items: NavItem[];
}

export interface DockTab {
  sectionId: NavSectionId;
  label: string;
  to: string;
  icon: LucideIcon;
}

export interface ActiveNav {
  page: NavPage | null;
  item: NavItem | null;
  area: NavArea | null;
}

export interface NavBadgeMeta {
  label: (n: number) => string;
  tone: NavBadgeTone;
}

export interface NavEntry {
  area: NavArea;
  item: NavItem;
  page: NavPage;
}

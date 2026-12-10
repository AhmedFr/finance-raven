import type { LucideIcon } from "lucide-react";

export type NavSectionId = "overview" | "pro" | "perso" | "caisses" | "patrimoine" | "impots" | "donnees";

export interface NavPage {
  to: string;
  label: string;
  match: "exact" | "prefix";
}

export interface NavSection {
  id: NavSectionId;
  label: string;
  icon: LucideIcon;
  pages: NavPage[];
}

export interface DockTab {
  sectionId: NavSectionId;
  label: string;
  to: string;
  icon: LucideIcon;
}

export interface ActiveNav {
  page: NavPage | null;
  sectionId: NavSectionId | null;
}

import { House, Landmark, Milestone, Receipt, Settings, Wallet } from "lucide-react";
import type { TabItem } from "./TabDock.types";

export const TAB_ITEMS: TabItem[] = [
  { to: "/", label: "Accueil", icon: House, end: true },
  { to: "/encaissements", label: "Encaissements", shortLabel: "Entrées", icon: Wallet },
  { to: "/depenses", label: "Dépenses", icon: Receipt },
  { to: "/impots", label: "Impôts", icon: Landmark },
  { to: "/bascule", label: "Bascule", icon: Milestone },
  { to: "/reglages", label: "Réglages", icon: Settings },
];

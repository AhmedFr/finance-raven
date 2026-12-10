import { Briefcase, Database, Gem, House, Landmark, PiggyBank, UserRound } from "lucide-react";
import type { DockTab, NavSection } from "./navigation.types";

export const DESKTOP_NAV_QUERY = "(min-width: 1024px)";

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "overview", label: "Vue d'ensemble", icon: House,
    pages: [
      { to: "/", label: "Accueil", match: "exact" },
      { to: "/echeances", label: "Échéances", match: "prefix" },
    ],
  },
  {
    id: "pro", label: "Pro", icon: Briefcase,
    pages: [
      { to: "/encaissements", label: "Encaissements", match: "prefix" },
      { to: "/bascule/calendrier", label: "Bascule", match: "prefix" },
      { to: "/bascule/simulateur", label: "Simulateur", match: "prefix" },
      { to: "/bascule/activites", label: "Activités", match: "prefix" },
      { to: "/bascule/dossier", label: "Dossier", match: "prefix" },
      { to: "/controle", label: "Contrôle", match: "exact" },
      { to: "/controle/declarations", label: "Déclarations", match: "prefix" },
      { to: "/controle/journal", label: "Journal", match: "prefix" },
    ],
  },
  {
    id: "perso", label: "Perso", icon: UserRound,
    pages: [
      { to: "/depenses", label: "Dépenses", match: "prefix" },
      { to: "/budget", label: "Budget", match: "exact" },
      { to: "/budget/categories", label: "Catégories", match: "prefix" },
      { to: "/budget/dettes", label: "Dettes", match: "prefix" },
    ],
  },
  {
    id: "caisses", label: "Caisses", icon: PiggyBank,
    pages: [
      { to: "/caisses", label: "Caisses", match: "prefix" },
      { to: "/caisses/regle", label: "Règle de répartition", match: "prefix" },
    ],
  },
  {
    id: "patrimoine", label: "Patrimoine", icon: Gem,
    pages: [
      { to: "/patrimoine", label: "Patrimoine", match: "exact" },
      { to: "/patrimoine/biens", label: "Biens", match: "prefix" },
    ],
  },
  {
    id: "impots", label: "Impôts", icon: Landmark,
    pages: [{ to: "/impots", label: "Impôts", match: "prefix" }],
  },
  {
    id: "donnees", label: "Données", icon: Database,
    pages: [
      { to: "/donnees/comptes", label: "Comptes", match: "prefix" },
      { to: "/donnees/import", label: "Importer un relevé", match: "prefix" },
      { to: "/donnees/transactions", label: "Transactions", match: "prefix" },
      { to: "/reglages", label: "Réglages", match: "prefix" },
      { to: "/reglages/notifications", label: "Notifications", match: "prefix" },
    ],
  },
];

const icon = (id: DockTab["sectionId"]) => NAV_SECTIONS.find((s) => s.id === id)!.icon;

export const DOCK_TABS: DockTab[] = [
  { sectionId: "overview", label: "Accueil", to: "/", icon: icon("overview") },
  { sectionId: "pro", label: "Pro", to: "/encaissements", icon: icon("pro") },
  { sectionId: "perso", label: "Perso", to: "/budget", icon: icon("perso") },
  { sectionId: "caisses", label: "Caisses", to: "/caisses", icon: icon("caisses") },
];

export const PATH_ALIASES: Record<string, string> = {
  "/bascule": "/bascule/calendrier",
  "/donnees": "/donnees/comptes",
};

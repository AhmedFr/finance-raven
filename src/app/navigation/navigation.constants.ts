import {
  ArrowDownUp, ArrowRightLeft, Bell, BanknoteArrowDown, Briefcase, CalendarClock, CalendarRange, ChartPie, ClipboardCheck, Database,
  FileUp, Gem, House, Landmark, PiggyBank, Receipt, Settings, UserRound, Wallet,
} from "lucide-react";
import type { DockTab, NavBadgeId, NavBadgeMeta, NavItem, NavSection } from "./navigation.types";

export const DESKTOP_NAV_QUERY = "(min-width: 1024px)";

export const NAV_BADGE_MAX = 99;

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "overview", label: "Vue d'ensemble", icon: House,
    items: [
      { id: "accueil", to: "/", label: "Accueil", match: "exact", icon: House },
      { id: "echeances", to: "/echeances", label: "Échéances", match: "prefix", icon: CalendarClock, badge: "deadlinesOverdue" },
      { id: "plan", to: "/plan", label: "Plan de l'année", match: "prefix", icon: CalendarRange },
    ],
  },
  {
    id: "pro", label: "Pro", icon: Briefcase,
    items: [
      { id: "encaissements", to: "/encaissements", label: "Encaissements", match: "prefix", icon: BanknoteArrowDown },
      {
        id: "bascule", to: "/bascule/calendrier", label: "Bascule", match: "prefix", icon: ArrowRightLeft,
        children: [
          { to: "/bascule/calendrier", label: "Calendrier", match: "prefix" },
          { to: "/bascule/simulateur", label: "Simulateur", match: "prefix" },
          { to: "/bascule/activites", label: "Activités", match: "prefix" },
          { to: "/bascule/dossier", label: "Dossier", match: "prefix" },
        ],
      },
      {
        id: "controle", to: "/controle", label: "Contrôle", match: "exact", icon: ClipboardCheck, badge: "controlTodo",
        children: [
          { to: "/controle/declarations", label: "Déclarations", match: "prefix" },
          { to: "/controle/journal", label: "Journal", match: "prefix" },
        ],
      },
    ],
  },
  {
    id: "perso", label: "Perso", icon: UserRound,
    items: [
      { id: "depenses", to: "/depenses", label: "Dépenses", match: "prefix", icon: Receipt },
      {
        id: "budget", to: "/budget", label: "Budget", match: "exact", icon: ChartPie, badge: "toClassify",
        children: [
          { to: "/budget/categories", label: "Catégories", match: "prefix" },
          { to: "/budget/dettes", label: "Dettes", match: "prefix" },
        ],
      },
    ],
  },
  {
    id: "caisses", label: "Caisses", icon: PiggyBank,
    items: [
      {
        id: "caisses", to: "/caisses", label: "Caisses", match: "prefix", icon: PiggyBank, badge: "toDistribute",
        children: [{ to: "/caisses/regle", label: "Règle de répartition", match: "prefix" }],
      },
    ],
  },
  {
    id: "patrimoine", label: "Patrimoine", icon: Gem,
    items: [
      {
        id: "patrimoine", to: "/patrimoine", label: "Patrimoine", match: "exact", icon: Gem,
        children: [{ to: "/patrimoine/biens", label: "Biens", match: "prefix" }],
      },
    ],
  },
  {
    id: "impots", label: "Impôts", icon: Landmark,
    items: [{ id: "impots", to: "/impots", label: "Impôts", match: "prefix", icon: Landmark }],
  },
  {
    id: "donnees", label: "Données", icon: Database,
    items: [
      { id: "comptes", to: "/donnees/comptes", label: "Comptes", match: "prefix", icon: Wallet },
      { id: "import", to: "/donnees/import", label: "Importer un relevé", match: "prefix", icon: FileUp },
      { id: "transactions", to: "/donnees/transactions", label: "Transactions", match: "prefix", icon: ArrowDownUp },
    ],
  },
];

export const NAV_FOOTER: NavItem[] = [
  { id: "reglages", to: "/reglages", label: "Réglages", match: "prefix", icon: Settings },
  { id: "notifications", to: "/reglages/notifications", label: "Notifications", match: "prefix", icon: Bell },
];

export const NAV_BADGES: Record<NavBadgeId, NavBadgeMeta> = {
  deadlinesOverdue: { label: (n) => `${n} en retard`, tone: "crit" },
  toClassify: { label: (n) => `${n} à classer`, tone: "neutral" },
  toDistribute: { label: (n) => `${n} à répartir`, tone: "neutral" },
  controlTodo: { label: (n) => `${n} à faire`, tone: "neutral" },
};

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

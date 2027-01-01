export interface PageEntry {
  section: string;
  name: string;
  path: string;
  parent?: string;
}

export const FOOTER = "footer";

export const NAV_PAGES: PageEntry[] = [
  { section: "Vue d'ensemble", name: "Accueil", path: "/" },
  { section: "Vue d'ensemble", name: "Échéances", path: "/echeances" },
  { section: "Vue d'ensemble", name: "Plan de l'année", path: "/plan" },
  { section: "Pro", name: "Encaissements", path: "/encaissements" },
  { section: "Pro", name: "Bascule", path: "/bascule/calendrier" },
  { section: "Pro", name: "Calendrier", path: "/bascule/calendrier", parent: "Bascule" },
  { section: "Pro", name: "Simulateur", path: "/bascule/simulateur", parent: "Bascule" },
  { section: "Pro", name: "Activités", path: "/bascule/activites", parent: "Bascule" },
  { section: "Pro", name: "Dossier", path: "/bascule/dossier", parent: "Bascule" },
  { section: "Pro", name: "Contrôle", path: "/controle" },
  { section: "Pro", name: "Déclarations", path: "/controle/declarations", parent: "Contrôle" },
  { section: "Pro", name: "Journal", path: "/controle/journal", parent: "Contrôle" },
  { section: "Perso", name: "Dépenses", path: "/depenses" },
  { section: "Perso", name: "Budget", path: "/budget" },
  { section: "Perso", name: "Catégories", path: "/budget/categories", parent: "Budget" },
  { section: "Perso", name: "Dettes", path: "/budget/dettes", parent: "Budget" },
  { section: "Caisses", name: "Caisses", path: "/caisses" },
  { section: "Caisses", name: "Règle de répartition", path: "/caisses/regle", parent: "Caisses" },
  { section: "Patrimoine", name: "Patrimoine", path: "/patrimoine" },
  { section: "Patrimoine", name: "Biens", path: "/patrimoine/biens", parent: "Patrimoine" },
  { section: "Impôts", name: "Impôts", path: "/impots" },
  { section: "Données", name: "Comptes", path: "/donnees/comptes" },
  { section: "Données", name: "Importer un relevé", path: "/donnees/import" },
  { section: "Données", name: "Transactions", path: "/donnees/transactions" },
  { section: FOOTER, name: "Réglages", path: "/reglages" },
  { section: FOOTER, name: "Notifications", path: "/reglages/notifications" },
];

export const DOCK_LABELS = ["Accueil", "Pro", "Perso", "Caisses"];

export const SECTIONS = [...new Set(NAV_PAGES.map((p) => p.section))].filter((s) => s !== FOOTER);

export const APPLICATION_GROUP = "Application";

export const pagePathRe = (path: string): RegExp => new RegExp(path === "/" ? "/$" : `${path}/?$`);

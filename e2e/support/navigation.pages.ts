export interface PageEntry {
  section: string;
  name: string;
  path: string;
}

export const NAV_PAGES: PageEntry[] = [
  { section: "Vue d'ensemble", name: "Accueil", path: "/" },
  { section: "Vue d'ensemble", name: "Échéances", path: "/echeances" },
  { section: "Pro", name: "Encaissements", path: "/encaissements" },
  { section: "Pro", name: "Bascule", path: "/bascule/calendrier" },
  { section: "Pro", name: "Simulateur", path: "/bascule/simulateur" },
  { section: "Pro", name: "Activités", path: "/bascule/activites" },
  { section: "Pro", name: "Dossier", path: "/bascule/dossier" },
  { section: "Perso", name: "Dépenses", path: "/depenses" },
  { section: "Perso", name: "Budget", path: "/budget" },
  { section: "Perso", name: "Catégories", path: "/budget/categories" },
  { section: "Perso", name: "Dettes", path: "/budget/dettes" },
  { section: "Caisses", name: "Caisses", path: "/caisses" },
  { section: "Caisses", name: "Règle de répartition", path: "/caisses/regle" },
  { section: "Patrimoine", name: "Patrimoine", path: "/patrimoine" },
  { section: "Patrimoine", name: "Biens", path: "/patrimoine/biens" },
  { section: "Impôts", name: "Impôts", path: "/impots" },
  { section: "Données", name: "Comptes", path: "/donnees/comptes" },
  { section: "Données", name: "Importer un relevé", path: "/donnees/import" },
  { section: "Données", name: "Transactions", path: "/donnees/transactions" },
  { section: "Données", name: "Réglages", path: "/reglages" },
];

export const DOCK_LABELS = ["Accueil", "Pro", "Perso", "Caisses"];

export const SECTIONS = [...new Set(NAV_PAGES.map((p) => p.section))];

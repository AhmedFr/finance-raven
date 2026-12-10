import { describe, expect, it } from "vitest";
import { DESKTOP_NAV_QUERY, DOCK_TABS, NAV_SECTIONS } from "./navigation.constants";
import { activePage, activeSection } from "./navigation.utils";

describe("navigation config", () => {
  it("lists the seven sections in order", () => {
    expect(NAV_SECTIONS.map((s) => s.id)).toEqual(["overview", "pro", "perso", "caisses", "patrimoine", "impots", "donnees"]);
    expect(NAV_SECTIONS.map((s) => s.label)).toEqual(["Vue d'ensemble", "Pro", "Perso", "Caisses", "Patrimoine", "Impôts", "Données"]);
  });
  it("has four dock tabs pointing to existing section pages", () => {
    expect(DOCK_TABS.map((t) => t.label)).toEqual(["Accueil", "Pro", "Perso", "Caisses"]);
    for (const tab of DOCK_TABS) {
      const section = NAV_SECTIONS.find((s) => s.id === tab.sectionId)!;
      expect(section.pages.map((p) => p.to)).toContain(tab.to);
    }
  });
  it("uses a 1024 px desktop query", () => {
    expect(DESKTOP_NAV_QUERY).toBe("(min-width: 1024px)");
  });
});

describe("activePage and activeSection", () => {
  const cases: Array<[string, string, string]> = [
    ["/", "Accueil", "overview"],
    ["/echeances", "Échéances", "overview"],
    ["/encaissements", "Encaissements", "pro"],
    ["/bascule", "Bascule", "pro"],
    ["/bascule/calendrier", "Bascule", "pro"],
    ["/bascule/simulateur", "Simulateur", "pro"],
    ["/bascule/activites", "Activités", "pro"],
    ["/bascule/dossier", "Dossier", "pro"],
    ["/controle", "Contrôle", "pro"],
    ["/controle/declarations", "Déclarations", "pro"],
    ["/controle/journal", "Journal", "pro"],
    ["/depenses", "Dépenses", "perso"],
    ["/budget", "Budget", "perso"],
    ["/budget/categories", "Catégories", "perso"],
    ["/budget/dettes", "Dettes", "perso"],
    ["/caisses", "Caisses", "caisses"],
    ["/caisses/abc123", "Caisses", "caisses"],
    ["/caisses/regle", "Règle de répartition", "caisses"],
    ["/patrimoine", "Patrimoine", "patrimoine"],
    ["/patrimoine/biens", "Biens", "patrimoine"],
    ["/impots", "Impôts", "impots"],
    ["/donnees", "Comptes", "donnees"],
    ["/donnees/comptes", "Comptes", "donnees"],
    ["/donnees/import", "Importer un relevé", "donnees"],
    ["/donnees/transactions", "Transactions", "donnees"],
    ["/reglages", "Réglages", "donnees"],
    ["/reglages/notifications", "Notifications", "donnees"],
    ["/impots/", "Impôts", "impots"],
  ];
  it.each(cases)("%s is %s in %s", (path, label, section) => {
    expect(activePage(path)?.label).toBe(label);
    expect(activeSection(path)).toBe(section);
  });
  it("tells /budget from /budget/dettes and /patrimoine from /patrimoine/biens", () => {
    expect(activePage("/budget")?.to).toBe("/budget");
    expect(activePage("/budget/dettes")?.to).toBe("/budget/dettes");
    expect(activePage("/patrimoine")?.to).toBe("/patrimoine");
    expect(activePage("/patrimoine/biens")?.to).toBe("/patrimoine/biens");
  });
  it("does not match a longer sibling name", () => {
    expect(activePage("/caissesx")).toBeNull();
  });
  it("returns null for unknown paths", () => {
    expect(activePage("/nope")).toBeNull();
    expect(activeSection("/nope")).toBeNull();
  });
});

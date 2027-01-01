import { describe, expect, it } from "vitest";
import { DESKTOP_NAV_QUERY, DOCK_TABS, NAV_BADGES, NAV_FOOTER, NAV_SECTIONS } from "./navigation.constants";
import { activeArea, activeNav, activePage, formatBadge, isGroupOpen, isItemOpen, navEntries, sectionBadgeTotal } from "./navigation.utils";

const section = (id: string) => NAV_SECTIONS.find((s) => s.id === id)!;
const item = (id: string) => NAV_SECTIONS.flatMap((s) => s.items).find((i) => i.id === id)!;

describe("navigation config", () => {
  it("lists the seven sections in order", () => {
    expect(NAV_SECTIONS.map((s) => s.id)).toEqual(["overview", "pro", "perso", "caisses", "patrimoine", "impots", "donnees"]);
    expect(NAV_SECTIONS.map((s) => s.label)).toEqual(["Vue d'ensemble", "Pro", "Perso", "Caisses", "Patrimoine", "Impôts", "Données"]);
  });
  it("lists items per section", () => {
    expect(NAV_SECTIONS.map((s) => s.items.map((i) => i.id))).toEqual([
      ["accueil", "echeances", "plan"],
      ["encaissements", "bascule", "controle"],
      ["depenses", "budget"],
      ["caisses"],
      ["patrimoine"],
      ["impots"],
      ["comptes", "import", "transactions"],
    ]);
    expect(NAV_FOOTER.map((i) => i.label)).toEqual(["Réglages", "Notifications"]);
  });
  it("has four dock tabs pointing to existing section items", () => {
    expect(DOCK_TABS.map((t) => t.label)).toEqual(["Accueil", "Pro", "Perso", "Caisses"]);
    for (const tab of DOCK_TABS) {
      expect(section(tab.sectionId).items.map((i) => i.to)).toContain(tab.to);
    }
  });
  it("uses a 1024 px desktop query", () => {
    expect(DESKTOP_NAV_QUERY).toBe("(min-width: 1024px)");
  });
  it("words each badge", () => {
    expect(NAV_BADGES.deadlinesOverdue.label(3)).toBe("3 en retard");
    expect(NAV_BADGES.deadlinesOverdue.tone).toBe("crit");
    expect(NAV_BADGES.toClassify.label(2)).toBe("2 à classer");
    expect(NAV_BADGES.toDistribute.label(1)).toBe("1 à répartir");
    expect(NAV_BADGES.controlTodo.label(4)).toBe("4 à faire");
  });
});

describe("activeNav table", () => {
  const cases: Array<[string, string, string, string]> = [
    ["/", "Accueil", "accueil", "overview"],
    ["/echeances", "Échéances", "echeances", "overview"],
    ["/plan", "Plan de l'année", "plan", "overview"],
    ["/encaissements", "Encaissements", "encaissements", "pro"],
    ["/bascule", "Calendrier", "bascule", "pro"],
    ["/bascule/calendrier", "Calendrier", "bascule", "pro"],
    ["/bascule/simulateur", "Simulateur", "bascule", "pro"],
    ["/bascule/activites", "Activités", "bascule", "pro"],
    ["/bascule/dossier", "Dossier", "bascule", "pro"],
    ["/controle", "Contrôle", "controle", "pro"],
    ["/controle/declarations", "Déclarations", "controle", "pro"],
    ["/controle/journal", "Journal", "controle", "pro"],
    ["/depenses", "Dépenses", "depenses", "perso"],
    ["/budget", "Budget", "budget", "perso"],
    ["/budget/categories", "Catégories", "budget", "perso"],
    ["/budget/dettes", "Dettes", "budget", "perso"],
    ["/caisses", "Caisses", "caisses", "caisses"],
    ["/caisses/abc123", "Caisses", "caisses", "caisses"],
    ["/caisses/regle", "Règle de répartition", "caisses", "caisses"],
    ["/patrimoine", "Patrimoine", "patrimoine", "patrimoine"],
    ["/patrimoine/biens", "Biens", "patrimoine", "patrimoine"],
    ["/impots", "Impôts", "impots", "impots"],
    ["/impots/", "Impôts", "impots", "impots"],
    ["/donnees", "Comptes", "comptes", "donnees"],
    ["/donnees/comptes", "Comptes", "comptes", "donnees"],
    ["/donnees/import", "Importer un relevé", "import", "donnees"],
    ["/donnees/transactions", "Transactions", "transactions", "donnees"],
    ["/reglages", "Réglages", "reglages", "footer"],
    ["/reglages/notifications", "Notifications", "notifications", "footer"],
  ];
  it.each(cases)("%s gives page %s, item %s, area %s", (path, label, itemId, area) => {
    const active = activeNav(path);
    expect(active.page?.label).toBe(label);
    expect(active.item?.id).toBe(itemId);
    expect(active.area).toBe(area);
    expect(activePage(path)?.label).toBe(label);
    expect(activeArea(path)).toBe(area);
  });
  it("lets a child beat its parent on an equal route", () => {
    const active = activeNav("/bascule/calendrier");
    expect(active.item?.label).toBe("Bascule");
    expect(active.page?.label).toBe("Calendrier");
  });
  it("lets the longest route win", () => {
    expect(activePage("/budget")?.to).toBe("/budget");
    expect(activePage("/budget/dettes")?.to).toBe("/budget/dettes");
    expect(activePage("/reglages/notifications")?.to).toBe("/reglages/notifications");
  });
  it("does not match a longer sibling name", () => {
    expect(activePage("/caissesx")).toBeNull();
  });
  it("returns null everywhere for unknown paths", () => {
    expect(activeNav("/nope")).toEqual({ page: null, item: null, area: null });
  });
});

describe("navEntries", () => {
  it("covers every destination once, footer last", () => {
    const entries = navEntries();
    const expected = [...NAV_SECTIONS.flatMap((s) => s.items), ...NAV_FOOTER].flatMap((i) => [i.to, ...(i.children ?? []).map((c) => c.to)]);
    expect(entries.map((e) => e.page.to)).toEqual(expected);
    expect(entries.at(-1)?.area).toBe("footer");
    expect(entries.filter((e) => e.area === "pro")).toHaveLength(9);
  });
});

describe("isGroupOpen and isItemOpen", () => {
  it("opens a group unless closed, and always the active one", () => {
    expect(isGroupOpen("pro", [], null)).toBe(true);
    expect(isGroupOpen("pro", ["pro"], null)).toBe(false);
    expect(isGroupOpen("pro", ["pro"], "pro")).toBe(true);
    expect(isGroupOpen("pro", ["perso"], "footer")).toBe(true);
  });
  it("opens an item with children when active or stored", () => {
    const bascule = item("bascule");
    expect(isItemOpen(bascule, [], null)).toBe(false);
    expect(isItemOpen(bascule, ["bascule"], null)).toBe(true);
    expect(isItemOpen(bascule, [], bascule)).toBe(true);
    expect(isItemOpen(item("impots"), ["impots"], item("impots"))).toBe(false);
  });
});

describe("badges helpers", () => {
  it("formats counts", () => {
    expect(formatBadge(0)).toBeNull();
    expect(formatBadge(-2)).toBeNull();
    expect(formatBadge(5)).toBe("5");
    expect(formatBadge(99)).toBe("99");
    expect(formatBadge(100)).toBe("99+");
  });
  it("sums the badges of a section", () => {
    const badges = { deadlinesOverdue: 2, toClassify: 3, toDistribute: 4, controlTodo: 5 };
    expect(sectionBadgeTotal(section("overview"), badges)).toBe(2);
    expect(sectionBadgeTotal(section("pro"), badges)).toBe(5);
    expect(sectionBadgeTotal(section("perso"), badges)).toBe(3);
    expect(sectionBadgeTotal(section("caisses"), badges)).toBe(4);
    expect(sectionBadgeTotal(section("impots"), badges)).toBe(0);
  });
});

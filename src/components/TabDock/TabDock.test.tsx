import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { TabDock } from "./TabDock";

describe("TabDock", () => {
  it("renders 6 tabs and marks the active one", () => {
    render(<MemoryRouter initialEntries={["/impots"]}><TabDock /></MemoryRouter>);
    expect(screen.getAllByRole("link")).toHaveLength(6);
    expect(screen.getByRole("link", { name: "Impôts" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Accueil" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("navigation", { name: "Navigation principale" })).toBeInTheDocument();
  });

  it("puts Bascule between Impôts and Réglages and keeps it active on its sub-routes", () => {
    render(<MemoryRouter initialEntries={["/bascule/simulateur"]}><TabDock /></MemoryRouter>);
    const names = screen.getAllByRole("link").map((l) => l.textContent);
    expect(names).toEqual(["Accueil", "Entrées", "Dépenses", "Impôts", "Bascule", "Réglages"]);
    expect(screen.getByRole("link", { name: "Bascule" })).toHaveAttribute("aria-current", "page");
  });

  it("shows Entrées for Encaissements while keeping its accessible name", () => {
    render(<MemoryRouter><TabDock /></MemoryRouter>);
    const link = screen.getByRole("link", { name: "Encaissements" });
    expect(link).toHaveTextContent("Entrées");
    expect(link).toHaveAttribute("aria-label", "Encaissements");
    expect(screen.getByRole("link", { name: "Accueil" })).not.toHaveAttribute("aria-label");
    expect(screen.getAllByRole("link").map((l) => l.getAttribute("aria-label") ?? l.textContent)).toEqual(["Accueil", "Encaissements", "Dépenses", "Impôts", "Bascule", "Réglages"]);
  });
});

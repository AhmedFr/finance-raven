import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";

vi.mock("../ControleScreen", () => ({ ControleScreen: () => <p>ecran points</p> }));
vi.mock("../declarations/DeclarationsScreen", () => ({ DeclarationsScreen: () => <p>ecran declarations</p> }));
vi.mock("../journal/JournalScreen", () => ({ JournalScreen: () => <p>ecran journal</p> }));

import { ControleRoutes } from "./ControleRoutes";

function renderAt(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><ControleRoutes /></MemoryRouter>);
}

describe("ControleRoutes", () => {
  it("shows the points screen on the index with the sub navigation", () => {
    renderAt("/");
    expect(screen.getByText("ecran points")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Contrôle" })).toBeInTheDocument();
  });

  it("routes declarations", () => {
    renderAt("/declarations");
    expect(screen.getByText("ecran declarations")).toBeInTheDocument();
  });

  it("routes the journal", () => {
    renderAt("/journal");
    expect(screen.getByText("ecran journal")).toBeInTheDocument();
  });

  it("redirects unknown paths to the points screen", () => {
    render(<MemoryRouter initialEntries={["/controle/inconnu"]}><Routes><Route path="controle/*" element={<ControleRoutes />} /></Routes></MemoryRouter>);
    expect(screen.getByText("ecran points")).toBeInTheDocument();
  });
});

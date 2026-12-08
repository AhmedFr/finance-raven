import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { BasculeNav } from "./BasculeNav";

describe("BasculeNav", () => {
  it("links the four sections and marks the current one", () => {
    render(<MemoryRouter initialEntries={["/bascule/simulateur"]}><BasculeNav /></MemoryRouter>);
    expect(screen.getByRole("navigation", { name: "Sections Bascule" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Calendrier" })).toHaveAttribute("href", "/bascule/calendrier");
    expect(screen.getByRole("link", { name: "Simulateur" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Activités" })).toHaveAttribute("href", "/bascule/activites");
    expect(screen.getByRole("link", { name: "Dossier" })).toHaveAttribute("href", "/bascule/dossier");
  });
});

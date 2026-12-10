import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { DonneesNav } from "./DonneesNav";

describe("DonneesNav", () => {
  it("links the three sections and marks the current one", () => {
    render(<MemoryRouter initialEntries={["/donnees/import"]}><DonneesNav /></MemoryRouter>);
    expect(screen.getByRole("navigation", { name: "Sections Données" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Comptes" })).toHaveAttribute("href", "/donnees/comptes");
    expect(screen.getByRole("link", { name: "Import" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Transactions" })).toHaveAttribute("href", "/donnees/transactions");
  });
});

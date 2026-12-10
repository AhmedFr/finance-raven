import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { DataSection } from "./DataSection";

describe("DataSection", () => {
  it("links the three Données screens", () => {
    render(<MemoryRouter><DataSection /></MemoryRouter>);
    expect(screen.getByRole("region", { name: "Données" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Importer un relevé" })).toHaveAttribute("href", "/donnees/import");
    expect(screen.getByRole("link", { name: "Comptes" })).toHaveAttribute("href", "/donnees/comptes");
    expect(screen.getByRole("link", { name: "Transactions" })).toHaveAttribute("href", "/donnees/transactions");
  });
});

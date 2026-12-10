import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { NET_WORTH_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetsCard } from "./AssetsCard";

describe("AssetsCard", () => {
  it("lists the latest values and links to the management screen", () => {
    render(<MemoryRouter><AssetsCard lines={NET_WORTH_FIXTURE.assets} /></MemoryRouter>);
    expect(screen.getByText("Voiture test")).toBeInTheDocument();
    expect(screen.getByText(/7\s500,00\s€/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Gérer les biens" })).toHaveAttribute("href", "/patrimoine/biens");
  });

  it("shows the empty state", () => {
    render(<MemoryRouter><AssetsCard lines={[]} /></MemoryRouter>);
    expect(screen.getByText("Aucun bien enregistré.")).toBeInTheDocument();
  });
});

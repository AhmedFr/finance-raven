import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { NET_WORTH_FIXTURE } from "../testing/patrimoineFixtures";
import { AccountsCard } from "./AccountsCard";

const renderCard = (lines = NET_WORTH_FIXTURE.accounts) => render(<MemoryRouter><AccountsCard lines={lines} /></MemoryRouter>);

describe("AccountsCard", () => {
  it("lists each account with its status", () => {
    renderCard();
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    expect(screen.getByText("Solde inconnu")).toBeInTheDocument();
    expect(screen.getByText("Taux manquant")).toBeInTheDocument();
    expect(screen.getByText(/225,00\s€/)).toBeInTheDocument();
    expect(screen.getAllByText("Pro")).toHaveLength(1);
  });

  it("links to the accounts", () => {
    renderCard();
    expect(screen.getByRole("link", { name: "Gérer les comptes" })).toHaveAttribute("href", "/donnees/comptes");
  });

  it("handles no account", () => {
    renderCard([]);
    expect(screen.getByText("Aucun compte pour le moment.")).toBeInTheDocument();
  });
});

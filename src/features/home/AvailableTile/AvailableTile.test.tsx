import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AvailableTile } from "./AvailableTile";

const plain = (el: HTMLElement) => (el.textContent ?? "").replace(/\s/g, " ");
const money = { accountsTotal: 10000, reserved: 3000, allocated: 2000, available: 5000 };

describe("AvailableTile", () => {
  it("shows the available money and its three rows", () => {
    render(<MemoryRouter><AvailableTile available={money} loaded /></MemoryRouter>);
    expect(screen.getByRole("region", { name: "Disponible réel" })).toBeInTheDocument();
    expect(plain(screen.getByTestId("available-total"))).toBe("5 000,00 €");
    expect(screen.getByText("Soldes")).toBeInTheDocument();
    expect(screen.getByText("Réserve fiscale")).toBeInTheDocument();
    expect(screen.getByText("Caisses affectées")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les caisses" })).toHaveAttribute("href", "/caisses");
  });

  it("keeps a negative amount visible", () => {
    render(<MemoryRouter><AvailableTile available={{ ...money, available: -250 }} loaded /></MemoryRouter>);
    expect(plain(screen.getByTestId("available-total"))).toMatch(/^[-−]250,00 €$/);
  });

  it("shows zero reserve and allocation without a minus sign", () => {
    render(<MemoryRouter><AvailableTile available={{ ...money, reserved: 0, allocated: 0 }} loaded /></MemoryRouter>);
    expect(screen.getByText("Réserve fiscale").parentElement).not.toHaveTextContent(/[-−]/);
    expect(screen.getByText("Caisses affectées").parentElement).not.toHaveTextContent(/[-−]/);
  });

  it("shows an error with a retry", () => {
    const onRetry = vi.fn();
    render(<MemoryRouter><AvailableTile available={money} loaded={false} error onRetry={onRetry} /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("shows no figure while loading", () => {
    render(<MemoryRouter><AvailableTile available={money} loaded={false} /></MemoryRouter>);
    expect(screen.queryByTestId("available-total")).not.toBeInTheDocument();
  });

  it("shows an empty state with a link when there is no account", () => {
    render(<MemoryRouter><AvailableTile available={money} loaded hasAccounts={false} /></MemoryRouter>);
    expect(screen.getByTestId("dashboard-available")).toHaveTextContent("Ajoute un compte pour voir ton disponible réel.");
    expect(screen.getByRole("link", { name: "Ajouter un compte" })).toHaveAttribute("href", "/donnees/comptes");
    expect(screen.queryByTestId("available-total")).not.toBeInTheDocument();
  });

  it("says balances are unavailable offline", () => {
    render(<MemoryRouter><AvailableTile available={money} loaded={false} unavailable /></MemoryRouter>);
    expect(screen.getByText("Soldes indisponibles hors ligne.")).toBeInTheDocument();
    expect(screen.queryByText("Calcul en cours…")).not.toBeInTheDocument();
  });
});

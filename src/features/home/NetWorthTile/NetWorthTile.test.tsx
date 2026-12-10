import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { netWorthFixture } from "../testing";
import { NetWorthTile } from "./NetWorthTile";

const plain = (el: HTMLElement) => (el.textContent ?? "").replace(/\s/g, " ");
const renderTile = (props: Partial<Parameters<typeof NetWorthTile>[0]> = {}) =>
  render(<MemoryRouter><NetWorthTile netWorth={netWorthFixture()} loaded {...props} /></MemoryRouter>);

describe("NetWorthTile", () => {
  it("shows the total and the signed breakdown", () => {
    renderTile();
    expect(screen.getByRole("region", { name: "Patrimoine net" })).toBeInTheDocument();
    expect(plain(screen.getByTestId("networth-total"))).toBe("14 000,00 €");
    expect(plain(screen.getByTestId("networth-accounts"))).toBe("12 000,00 €");
    expect(plain(screen.getByTestId("networth-assets"))).toBe("5 000,00 €");
    expect(plain(screen.getByTestId("networth-debts"))).toMatch(/^[-−]2 000,00 €$/);
    expect(plain(screen.getByTestId("networth-taxes"))).toMatch(/^[-−]1 000,00 €$/);
  });

  it("shows the total to the cent", () => {
    renderTile({ netWorth: netWorthFixture({ total: 2563.27 }) });
    expect(plain(screen.getByTestId("networth-total"))).toBe("2 563,27 €");
  });

  it("shows zero debts and taxes without a minus sign", () => {
    renderTile({ netWorth: netWorthFixture({ debtsTotal: 0, taxesDue: { ...netWorthFixture().taxesDue, total: 0 } }) });
    expect(plain(screen.getByTestId("networth-debts"))).toBe("0,00 €");
    expect(plain(screen.getByTestId("networth-taxes"))).toBe("0,00 €");
  });

  it("shows an error with a retry instead of the loading text", () => {
    const onRetry = vi.fn();
    renderTile({ loaded: false, error: true, onRetry });
    expect(screen.queryByText("Calcul en cours…")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("links to the patrimoine page", () => {
    renderTile();
    expect(screen.getByRole("link", { name: "Voir le patrimoine" })).toHaveAttribute("href", "/patrimoine");
  });

  it("counts the accounts without balance", () => {
    renderTile({ netWorth: netWorthFixture({ missingAccounts: 2 }) });
    expect(screen.getByText("2 comptes sans solde")).toBeInTheDocument();
  });

  it("shows no figure while loading", () => {
    renderTile({ loaded: false });
    expect(screen.queryByTestId("networth-total")).not.toBeInTheDocument();
    expect(screen.getByTestId("dashboard-networth")).toBeInTheDocument();
  });

  it("notes that only assets and taxes count without any account", () => {
    renderTile();
    expect(screen.getByText("Aucun compte : seuls les biens et les impôts sont comptés.")).toBeInTheDocument();
  });

  it("hides the no account note when an account exists", () => {
    const line = { accountId: "a", bank: "Qonto", label: "Pro", scope: "pro", kind: "checking", currency: "EUR", amount: 100, date: "2026-12-01" } as const;
    renderTile({ netWorth: netWorthFixture({ accounts: [line as never] }) });
    expect(screen.queryByText(/Aucun compte/)).not.toBeInTheDocument();
  });

  it("says balances are unavailable offline", () => {
    renderTile({ loaded: false, unavailable: true });
    expect(screen.getByText("Soldes indisponibles hors ligne.")).toBeInTheDocument();
    expect(screen.queryByText("Calcul en cours…")).not.toBeInTheDocument();
  });
});

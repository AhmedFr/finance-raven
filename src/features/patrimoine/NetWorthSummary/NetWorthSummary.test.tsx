import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NET_WORTH_FIXTURE } from "../testing/patrimoineFixtures";
import { NetWorthSummary } from "./NetWorthSummary";

const text = (el: HTMLElement) => el.textContent?.replace(/\s/g, " ") ?? "";

describe("NetWorthSummary", () => {
  it("shows the total and the signed breakdown", () => {
    render(<NetWorthSummary netWorth={NET_WORTH_FIXTURE} />);
    expect(text(screen.getByTestId("patrimoine-total"))).toBe("11 475,00 €");
    const breakdown = screen.getByTestId("patrimoine-breakdown");
    expect(text(within(breakdown).getByTestId("patrimoine-accounts"))).toContain("5 225,00 €");
    expect(text(within(breakdown).getByTestId("patrimoine-assets"))).toContain("7 500,00 €");
    expect(text(within(breakdown).getByTestId("patrimoine-debts"))).toMatch(/[-−]800,00 €/);
    expect(text(within(breakdown).getByTestId("patrimoine-taxes"))).toMatch(/[-−]450,00 €/);
  });

  it("shows zero debts and taxes without a minus sign", () => {
    const zero = { ...NET_WORTH_FIXTURE, debtsTotal: 0, taxesDue: { ...NET_WORTH_FIXTURE.taxesDue, total: 0 } };
    render(<NetWorthSummary netWorth={zero} />);
    expect(text(screen.getByTestId("patrimoine-debts"))).toContain("0,00 €");
    expect(text(screen.getByTestId("patrimoine-debts"))).not.toMatch(/[-−]/);
    expect(text(screen.getByTestId("patrimoine-taxes"))).not.toMatch(/[-−]/);
  });

  it("notes the accounts without balance", () => {
    render(<NetWorthSummary netWorth={NET_WORTH_FIXTURE} />);
    expect(screen.getByText("2 comptes sans solde")).toBeInTheDocument();
  });

  it("uses the singular and hides the note when nothing is missing", () => {
    const { rerender } = render(<NetWorthSummary netWorth={{ ...NET_WORTH_FIXTURE, missingAccounts: 1 }} />);
    expect(screen.getByText("1 compte sans solde")).toBeInTheDocument();
    rerender(<NetWorthSummary netWorth={{ ...NET_WORTH_FIXTURE, missingAccounts: 0 }} />);
    expect(screen.queryByText(/sans solde/)).not.toBeInTheDocument();
  });

  it("notes that only assets and taxes count without any account", () => {
    render(<NetWorthSummary netWorth={{ ...NET_WORTH_FIXTURE, accounts: [] }} />);
    expect(screen.getByText("Aucun compte : seuls les biens et les impôts sont comptés.")).toBeInTheDocument();
  });
});

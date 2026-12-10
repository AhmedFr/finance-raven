import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { formatDay } from "../../../domain/format/format";
import { PriceChangeForm } from "./PriceChangeForm";
import { AFTER_END_ERROR } from "./PriceChangeForm.constants";

const sub: Subscription = {
  id: "s1", label: "Stockage cloud", scope: "pro", categoryId: "autre", endDate: null,
  prices: [{ id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: "1 To" }],
};

describe("PriceChangeForm", () => {
  it("shows the current price and defaults the effective date to next month", () => {
    render(<PriceChangeForm subscription={sub} today="2026-10-09" onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByText(/tarif actuel 10 € \/ mois \(1 To\)/)).toBeInTheDocument();
    expect(screen.getByLabelText("Date d'effet")).toHaveValue("2026-11-01");
    expect(screen.getByLabelText("Devise")).toHaveValue("EUR");
    expect(screen.getByLabelText("Période")).toHaveValue("mensuel");
  });
  it("submits the new price", async () => {
    const onSubmit = vi.fn();
    render(<PriceChangeForm subscription={sub} today="2026-10-09" onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.type(screen.getByLabelText("Nouvelle formule"), "2 To");
    await userEvent.type(screen.getByLabelText("Montant"), "20");
    await userEvent.click(screen.getByRole("button", { name: "Programmer le changement" }));
    expect(onSubmit).toHaveBeenCalledWith({ from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" });
  });
  it("shows an error without an amount", async () => {
    const onSubmit = vi.fn();
    render(<PriceChangeForm subscription={sub} today="2026-10-09" onSubmit={onSubmit} onCancel={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Programmer le changement" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Indique un montant valide.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("warns and refuses a date after the end date", async () => {
    const onSubmit = vi.fn();
    const ended = { ...sub, endDate: "2026-10-31" };
    render(<PriceChangeForm subscription={ended} today="2026-10-09" onSubmit={onSubmit} onCancel={vi.fn()} />);
    expect(screen.getByTestId("price-change-after-end")).toHaveTextContent(
      `Cet abonnement se termine le ${formatDay("2026-10-31")} : un changement après cette date ne s'appliquera jamais.`,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Montant"), "20");
    await userEvent.click(screen.getByRole("button", { name: "Programmer le changement" }));
    expect(screen.getByRole("alert")).toHaveTextContent(AFTER_END_ERROR);
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("shows no warning without an end date", () => {
    render(<PriceChangeForm subscription={sub} today="2026-10-09" onSubmit={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.queryByTestId("price-change-after-end")).not.toBeInTheDocument();
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { PriceChangeSheet } from "./PriceChangeSheet";

const seed = () =>
  useAppStore.getState().addSubscription({
    label: "Cloud", scope: "pro", categoryId: "logiciels-services", endDate: "2026-10-31",
    prices: [{ from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
  });
const stored = (id: string): Subscription => useAppStore.getState().expenses.subscriptions.find((s) => s.id === id) as Subscription;
const setDate = async (value: string) => {
  const field = screen.getByLabelText("Date d'effet");
  await userEvent.clear(field);
  await userEvent.type(field, value);
};

beforeEach(() => useAppStore.setState(initialState("2026-10-09")));

describe("PriceChangeSheet", () => {
  it("keeps the sheet open and the prices unchanged for a date after the end", async () => {
    const sub = seed();
    const onClose = vi.fn();
    render(<PriceChangeSheet subscription={sub} today="2026-10-09" onClose={onClose} />);
    await userEvent.type(screen.getByLabelText("Montant"), "20");
    await userEvent.click(screen.getByRole("button", { name: "Programmer le changement" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(stored(sub.id).prices).toHaveLength(1);
  });
  it("adds the price and closes for a valid date", async () => {
    const sub = seed();
    const onClose = vi.fn();
    render(<PriceChangeSheet subscription={sub} today="2026-10-09" onClose={onClose} />);
    await userEvent.type(screen.getByLabelText("Montant"), "20");
    await setDate("2026-10-20");
    await userEvent.click(screen.getByRole("button", { name: "Programmer le changement" }));
    expect(onClose).toHaveBeenCalledOnce();
    expect(stored(sub.id).prices.map((p) => [p.from, p.amount])).toEqual([["2026-01-01", 10], ["2026-10-20", 20]]);
  });
});

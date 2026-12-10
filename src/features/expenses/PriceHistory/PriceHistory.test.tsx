import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { SubscriptionPrice } from "../../../domain/expenses/expenses.types";
import { PriceHistory } from "./PriceHistory";

const prices: SubscriptionPrice[] = [
  { id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null },
  { id: "p2", from: "2026-11-01", amount: 20, currency: "EUR", period: "mensuel", planLabel: "2 To" },
];

describe("PriceHistory", () => {
  it("lists each price with its start date and plan", () => {
    render(<PriceHistory prices={prices} today="2026-10-09" onRemove={vi.fn()} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Depuis le 1 janv. 2025 : 10 € / mois");
    expect(items[1]).toHaveTextContent("Depuis le 1 nov. 2026 : 20 € / mois (2 To)");
  });
  it("offers removal only for future prices", async () => {
    const onRemove = vi.fn();
    render(<PriceHistory prices={prices} today="2026-10-09" onRemove={onRemove} />);
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le tarif du 1 nov. 2026" }));
    expect(onRemove).toHaveBeenCalledWith("p2");
  });
  it("never offers removal for a lone price", () => {
    render(<PriceHistory prices={[prices[1]]} today="2026-10-09" onRemove={vi.fn()} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

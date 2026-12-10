import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PurchaseSection } from "./PurchaseSection";

const fx = { USD: 0.5, GBP: 1, CHF: 1 };
const groups = [{
  monthIndex: 2026 * 12 + 5,
  label: "juin 2026",
  total: 100,
  purchases: [{ id: "a", date: "2026-06-12", label: "Casque", amount: 100, currency: "EUR" as const, scope: "pro" as const, categoryId: "materiel", notes: "" }],
}];

describe("PurchaseSection", () => {
  it("shows an empty text and the add button", async () => {
    const onAdd = vi.fn();
    render(<PurchaseSection groups={[]} fx={fx} onAdd={onAdd} onOpen={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "Achats" })).toBeInTheDocument();
    expect(screen.getByText("Aucun achat pour l'instant.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter un achat" }));
    expect(onAdd).toHaveBeenCalledOnce();
  });
  it("renders one section per month", () => {
    render(<PurchaseSection groups={groups} fx={fx} onAdd={vi.fn()} onOpen={vi.fn()} />);
    expect(screen.getByRole("region", { name: "juin 2026" })).toBeInTheDocument();
    expect(screen.queryByText("Aucun achat pour l'instant.")).toBeNull();
  });
});

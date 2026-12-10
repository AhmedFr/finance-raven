import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Purchase } from "../../../domain/expenses/expenses.types";
import { PurchaseRow } from "./PurchaseRow";

const fx = { USD: 0.5, GBP: 1, CHF: 1 };
const purchase: Purchase = { id: "p", date: "2026-06-10", label: "Casque", amount: 1234, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" };

describe("PurchaseRow", () => {
  it("shows label, date, category, scope and amount", () => {
    render(<PurchaseRow purchase={purchase} fx={fx} onOpen={vi.fn()} />);
    const row = screen.getByTestId("purchase-row");
    expect(row).toHaveAccessibleName("Modifier l'achat Casque");
    expect(row.textContent).toContain("Casque");
    expect(row.textContent).toContain("10 juin 2026");
    expect(row.textContent).toContain("Matériel");
    expect(row.textContent).toContain("Pro");
    expect(row.textContent).toMatch(/1\s234\s€/);
  });
  it("adds the EUR value for a foreign currency", () => {
    render(<PurchaseRow purchase={{ ...purchase, amount: 200, currency: "USD", scope: "perso" }} fx={fx} onOpen={vi.fn()} />);
    const row = screen.getByTestId("purchase-row");
    expect(row.textContent).toMatch(/200\s\$/);
    expect(row.textContent).toMatch(/100\s€/);
    expect(row.textContent).toContain("Perso");
  });
  it("shows the linked pill only when linked", () => {
    const { rerender } = render(<PurchaseRow purchase={purchase} fx={fx} onOpen={vi.fn()} />);
    expect(screen.queryByTestId("purchase-linked")).toBeNull();
    rerender(<PurchaseRow purchase={purchase} fx={fx} linked onOpen={vi.fn()} />);
    expect(screen.getByTestId("purchase-linked")).toHaveTextContent("Rapproché");
  });
  it("opens on click", async () => {
    const onOpen = vi.fn();
    render(<PurchaseRow purchase={purchase} fx={fx} onOpen={onOpen} />);
    await userEvent.click(screen.getByTestId("purchase-row"));
    expect(onOpen).toHaveBeenCalledOnce();
  });
});

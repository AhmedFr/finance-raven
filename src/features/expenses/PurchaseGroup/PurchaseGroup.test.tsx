import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PurchaseGroup } from "./PurchaseGroup";

const fx = { USD: 0.5, GBP: 1, CHF: 1 };
const group = {
  monthIndex: 2026 * 12 + 5,
  label: "juin 2026",
  total: 150,
  purchases: [
    { id: "a", date: "2026-06-12", label: "Casque", amount: 100, currency: "EUR" as const, scope: "pro" as const, categoryId: "materiel", notes: "" },
    { id: "b", date: "2026-06-10", label: "Livre", amount: 50, currency: "EUR" as const, scope: "perso" as const, categoryId: "loisirs", notes: "" },
  ],
};

describe("PurchaseGroup", () => {
  it("renders a labelled month section with its total and rows", () => {
    render(<PurchaseGroup group={group} fx={fx} onOpen={vi.fn()} />);
    const section = screen.getByRole("region", { name: "juin 2026" });
    expect(section.textContent).toMatch(/150\s€/);
    expect(screen.getAllByTestId("purchase-row")).toHaveLength(2);
  });
  it("opens a purchase by id", async () => {
    const onOpen = vi.fn();
    render(<PurchaseGroup group={group} fx={fx} onOpen={onOpen} />);
    await userEvent.click(screen.getByRole("button", { name: "Modifier l'achat Livre" }));
    expect(onOpen).toHaveBeenCalledWith("b");
  });
});

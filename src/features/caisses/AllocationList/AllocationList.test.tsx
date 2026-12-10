import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { allocation } from "../testing/caissesFixtures";
import { AllocationList } from "./AllocationList";

describe("AllocationList", () => {
  it("shows an empty message", () => {
    render(<AllocationList allocations={[]} onRemove={vi.fn()} />);
    expect(screen.getByText("Aucun mouvement pour l'instant.")).toBeInTheDocument();
  });

  it("labels each origin and removes by id", async () => {
    const onRemove = vi.fn();
    render(
      <AllocationList
        onRemove={onRemove}
        allocations={[
          allocation({ id: "a", origin: "split", date: "2026-11-06", amount: 750 }),
          allocation({ id: "b", origin: "tax_payment", date: "2026-11-20", amount: -1234 }),
          allocation({ id: "c", origin: "opening", date: "2026-11-01", amount: 1000 }),
          allocation({ id: "d", origin: "manual", date: "2026-11-02", amount: 5 }),
        ]}
      />,
    );
    const rows = screen.getAllByTestId("allocation-row");
    expect(rows.map((r) => r.textContent)).toEqual([
      expect.stringContaining("Répartition"), expect.stringContaining("Paiement d'impôt"), expect.stringContaining("Montant de départ"), expect.stringContaining("Mouvement"),
    ]);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer le mouvement du 20 nov. 2026" }));
    expect(onRemove).toHaveBeenCalledWith("b");
  });
});

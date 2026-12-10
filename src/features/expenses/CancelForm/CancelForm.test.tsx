import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { CancelForm } from "./CancelForm";

const sub = (endDate: string | null): Subscription => ({
  id: "s1", label: "Streaming", scope: "perso", categoryId: "loisirs", endDate,
  prices: [{ id: "p", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
});

describe("CancelForm", () => {
  it("defaults to the last day of the month and confirms", async () => {
    const onSubmit = vi.fn();
    render(<CancelForm subscription={sub(null)} today="2026-10-09" onSubmit={onSubmit} onResume={vi.fn()} onCancel={vi.fn()} />);
    expect(screen.getByLabelText("Dernier jour")).toHaveValue("2026-10-31");
    expect(screen.queryByRole("button", { name: "Reprendre l'abonnement" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Confirmer la résiliation" }));
    expect(onSubmit).toHaveBeenCalledWith("2026-10-31");
  });
  it("offers to resume an already cancelled subscription", async () => {
    const onResume = vi.fn();
    render(<CancelForm subscription={sub("2026-12-31")} today="2026-10-09" onSubmit={vi.fn()} onResume={onResume} onCancel={vi.fn()} />);
    expect(screen.getByLabelText("Dernier jour")).toHaveValue("2026-12-31");
    await userEvent.click(screen.getByRole("button", { name: "Reprendre l'abonnement" }));
    expect(onResume).toHaveBeenCalled();
  });
});

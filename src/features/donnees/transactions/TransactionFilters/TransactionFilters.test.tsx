import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NO_FILTERS } from "../filters";
import { TransactionFilters } from "./TransactionFilters";

const accounts = [{ id: "a", bank: "Wise", label: "Wise EUR", currency: "EUR" as const, scope: "pro" as const, kind: "courant" as const, openingBalance: null }];

describe("TransactionFilters", () => {
  it("labels every control and emits patches", async () => {
    const onChange = vi.fn();
    render(<TransactionFilters accounts={accounts} value={NO_FILTERS} onChange={onChange} />);
    await userEvent.selectOptions(screen.getByLabelText("Compte"), "a");
    expect(onChange).toHaveBeenLastCalledWith({ accountId: "a" });
    await userEvent.selectOptions(screen.getByLabelText("Usage"), "Pro");
    expect(onChange).toHaveBeenLastCalledWith({ scope: "pro" });
    await userEvent.click(screen.getByLabelText("À rapprocher"));
    expect(onChange).toHaveBeenLastCalledWith({ toReconcile: true });
    await userEvent.click(screen.getByLabelText("Virements internes"));
    expect(onChange).toHaveBeenLastCalledWith({ transfers: true });
    expect(screen.getByLabelText("Mois")).toHaveAttribute("type", "month");
  });
});

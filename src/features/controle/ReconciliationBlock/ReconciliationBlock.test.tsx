import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { makeEntry } from "../../../domain/testing/fixtures";
import { makeTransaction } from "../../../domain/statements/statements.fixtures";
import { ReconciliationBlock } from "./ReconciliationBlock";

const entries = [
  makeEntry({ id: "a", label: "Mission A", date: "2026-10-05", amount: 1000 }),
  makeEntry({ id: "b", label: "Mission B", date: "2026-11-05", amount: 2000 }),
  makeEntry({ id: "c", label: "Prévu", status: "prevu" }),
];

describe("ReconciliationBlock", () => {
  it("shows the share and lists receipts without a bank line", () => {
    const transactions = [makeTransaction({ entryId: "a", amount: 1000 })];
    render(<MemoryRouter><ReconciliationBlock entries={entries} transactions={transactions} ready /></MemoryRouter>);
    expect(screen.getByTestId("reconciliation-share")).toHaveTextContent("50 %");
    expect(screen.getByTestId("reconciliation-share")).toHaveTextContent("1 sur 2");
    const rows = within(screen.getByTestId("unreconciled-list")).getAllByRole("listitem");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toHaveTextContent("Mission B");
    expect(screen.getByRole("link", { name: "Rapprocher dans les transactions" })).toHaveAttribute("href", "/donnees/transactions");
  });

  it("shows no list when every receipt is reconciled", () => {
    const transactions = [makeTransaction({ entryId: "a" }), makeTransaction({ entryId: "b" })];
    render(<MemoryRouter><ReconciliationBlock entries={entries} transactions={transactions} ready /></MemoryRouter>);
    expect(screen.queryByTestId("unreconciled-list")).not.toBeInTheDocument();
    expect(screen.getByTestId("reconciliation-share")).toHaveTextContent("100 %");
  });

  it("waits for the statements", () => {
    render(<MemoryRouter><ReconciliationBlock entries={entries} transactions={[]} ready={false} /></MemoryRouter>);
    expect(screen.getByText("Chargement de tes relevés.")).toBeInTheDocument();
  });
});

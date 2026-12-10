import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TransactionRow } from "./TransactionRow";
import { TRANSACTION_FIXTURE } from "./TransactionRow.fixtures";

describe("TransactionRow", () => {
  it("shows counterparty, date, account and amount without badges", async () => {
    const onOpen = vi.fn();
    render(<TransactionRow transaction={TRANSACTION_FIXTURE} accountLabel="Wise EUR" onOpen={onOpen} />);
    const row = screen.getByTestId("transaction-row");
    expect(row.textContent).toContain("Client Nord");
    expect(row.textContent).toContain("6 nov. 2026 · Wise EUR");
    expect(row.textContent).toMatch(/3\s000,00\s€/);
    expect(screen.queryByTestId("transfer-badge")).not.toBeInTheDocument();
    await userEvent.click(row);
    expect(onOpen).toHaveBeenCalledOnce();
  });
  it("shows the category badge when categorised", () => {
    render(<TransactionRow transaction={{ ...TRANSACTION_FIXTURE, categoryId: "courses" }} accountLabel="Wise EUR" onOpen={vi.fn()} />);
    expect(screen.getByTestId("category-badge")).toHaveTextContent("Courses");
  });
  it("falls back to the raw label and shows badges", () => {
    render(
      <TransactionRow
        transaction={{ ...TRANSACTION_FIXTURE, counterparty: null, amount: -12, transferPairId: "p", entryId: "e", taxPaymentRef: "cfe:2026" }}
        accountLabel="Wise EUR"
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByTestId("transaction-row")).toHaveAccessibleName("Ouvrir la transaction Received from Client Nord FACT-2026-11");
    expect(screen.getByTestId("transfer-badge")).toHaveTextContent("Virement interne");
    expect(screen.getByTestId("reconciled-badge")).toHaveTextContent("Encaissement rapproché");
    expect(screen.getByTestId("tax-badge")).toHaveTextContent("CFE 2026");
  });
});

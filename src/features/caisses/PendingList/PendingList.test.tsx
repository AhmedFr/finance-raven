import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { PendingRow } from "../model";
import { PendingList } from "./PendingList";

const row: PendingRow = { key: "receipt:tx:t1", request: { kind: "receipt", entryId: "e1", transactionId: "t1" }, title: "Mission novembre", date: "2026-11-06", amount: 3000 };

describe("PendingList", () => {
  it("renders nothing without rows", () => {
    const { container } = render(<PendingList rows={[]} onDistribute={vi.fn()} onDismiss={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("lists rows and reports the chosen action", async () => {
    const onDistribute = vi.fn();
    const onDismiss = vi.fn();
    render(<PendingList rows={[row]} onDistribute={onDistribute} onDismiss={onDismiss} />);
    expect(screen.getByTestId("pending-proposal").textContent).toContain("Mission novembre");
    await userEvent.click(screen.getByRole("button", { name: "Répartir" }));
    expect(onDistribute).toHaveBeenCalledWith(row);
    await userEvent.click(screen.getByRole("button", { name: "Ignorer" }));
    expect(onDismiss).toHaveBeenCalledWith(row);
  });
});

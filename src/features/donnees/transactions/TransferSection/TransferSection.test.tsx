import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { TRANSACTION_FIXTURE } from "../TransactionRow/TransactionRow.fixtures";
import { TransferSection } from "./TransferSection";

describe("TransferSection", () => {
  it("unpairs a paired transfer", async () => {
    const onUnpair = vi.fn();
    render(<TransferSection paired candidates={[]} onUnpair={onUnpair} onPair={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Dissocier le virement" }));
    expect(onUnpair).toHaveBeenCalledOnce();
  });
  it("lists candidates and pairs one", async () => {
    const onPair = vi.fn();
    render(<TransferSection paired={false} candidates={[{ transaction: { ...TRANSACTION_FIXTURE, id: "c1", amount: 1500 }, accountLabel: "LCL" }]} onUnpair={vi.fn()} onPair={onPair} />);
    expect(screen.getByText("Associer à un virement", { selector: "h3" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Associer" }));
    expect(onPair).toHaveBeenCalledWith("c1");
  });
  it("says so when there is no candidate", () => {
    render(<TransferSection paired={false} candidates={[]} onUnpair={vi.fn()} onPair={vi.fn()} />);
    expect(screen.getByText("Aucune transaction ne correspond à un virement.")).toBeInTheDocument();
  });
});

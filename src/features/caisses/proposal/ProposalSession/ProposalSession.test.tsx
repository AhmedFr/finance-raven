import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProposalSession } from "./ProposalSession";

vi.mock("../../../../data/statements", () => ({
  useStatementsData: () => ({ status: "ready", transactions: [], accounts: [] }),
  useRates: () => ({ lookup: () => null, ecb: null }),
}));

describe("ProposalSession", () => {
  it("closes the request when its entry no longer exists", () => {
    const onClose = vi.fn();
    render(<ProposalSession request={{ kind: "receipt", entryId: "gone", transactionId: null }} onClose={onClose} onDone={vi.fn()} />);
    expect(onClose).toHaveBeenCalled();
  });
});

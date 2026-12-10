import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useProposalStore } from "../proposalStore";
import { ProposalHost } from "./ProposalHost";

vi.mock("../ProposalSession", () => ({
  ProposalSession: ({ onDone, onClose }: { onDone: (m: string) => void; onClose: () => void }) => (
    <button type="button" onClick={() => { onDone("Répartition enregistrée"); onClose(); }}>session</button>
  ),
}));

describe("ProposalHost", () => {
  beforeEach(() => useProposalStore.getState().close());
  it("renders nothing while idle", () => {
    const { container } = render(<ProposalHost />);
    expect(container).toBeEmptyDOMElement();
  });
  it("mounts the session for a request and keeps the toast after it closes", async () => {
    render(<ProposalHost />);
    act(() => useProposalStore.getState().open({ kind: "receipt", entryId: "e", transactionId: null }));
    act(() => screen.getByRole("button", { name: "session" }).click());
    expect(screen.queryByRole("button", { name: "session" })).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("Répartition enregistrée");
  });
});

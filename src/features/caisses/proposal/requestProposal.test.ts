import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../store/appStore";
import type { ProposalRequest } from "../../../domain/caisses";
import { CAISSES } from "./proposal.fixtures";
import { useProposalStore } from "./proposalStore";
import { requestProposal } from "./requestProposal";

const receipt: ProposalRequest = { kind: "receipt", entryId: "e1", transactionId: "t1" };
const tax: ProposalRequest = { kind: "tax_payment", transactionId: "t2", ref: "r" };

function setCaisses(patch: Partial<typeof CAISSES>) {
  useAppStore.setState({ caisses: { ...CAISSES, ...patch } });
}

describe("requestProposal", () => {
  beforeEach(() => {
    useProposalStore.getState().close();
    setCaisses({});
  });
  it("opens a receipt proposal", () => {
    requestProposal(receipt);
    expect(useProposalStore.getState().request).toEqual(receipt);
  });
  it("does nothing when caisses are not set up", () => {
    setCaisses({ setupAt: null });
    requestProposal(receipt);
    expect(useProposalStore.getState().request).toBeNull();
  });
  it("does nothing for a receipt with an empty rule", () => {
    setCaisses({ rule: { steps: [{ kind: "percent_of_gross", envelopeId: "res", percent: 0 }] } });
    requestProposal(receipt);
    expect(useProposalStore.getState().request).toBeNull();
  });
  it("does nothing when the receipt is already allocated", () => {
    setCaisses({ allocations: [{ id: "a", envelopeId: "res", date: "2026-11-06", amount: 1, origin: "split", transactionId: "t1", entryId: "e1", taxPaymentRef: null }] });
    requestProposal(receipt);
    expect(useProposalStore.getState().request).toBeNull();
  });
  it("opens a tax proposal even with an empty rule", () => {
    setCaisses({ rule: { steps: [] } });
    requestProposal(tax);
    expect(useProposalStore.getState().request).toEqual(tax);
  });
  it("does nothing for a tax payment without reserve", () => {
    setCaisses({ envelopes: CAISSES.envelopes.slice(1) });
    requestProposal(tax);
    expect(useProposalStore.getState().request).toBeNull();
  });
});

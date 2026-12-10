import { describe, expect, it } from "vitest";
import { proposalTransfers } from "./proposalTransfers";
import { CAISSES } from "./proposal.fixtures";
import type { ProposalSubject } from "./proposal.types";

const KNOWN = new Set(["wise", "livret", "perso"]);
const receipt: ProposalSubject = { request: { kind: "receipt", entryId: "e", transactionId: "t" }, label: "x", date: "2026-11-06", amount: 3000, fixedAccountId: "wise", entryId: "e" };
const tax: ProposalSubject = { request: { kind: "tax_payment", transactionId: "t", ref: "r" }, label: "x", date: "2026-11-20", amount: 1234, fixedAccountId: "wise", entryId: null };

describe("proposalTransfers", () => {
  it("groups the receipt moves by pair of accounts", () => {
    const lines = [
      { envelopeId: "res", amount: 750 }, { envelopeId: "vie", amount: 1000 }, { envelopeId: "pre", amount: 500 },
      { envelopeId: "pro", amount: 750 }, { envelopeId: "imm", amount: 0 },
    ];
    expect(proposalTransfers(receipt, lines, CAISSES, "wise", KNOWN)).toEqual([
      { fromAccountId: "wise", toAccountId: "livret", amount: 2000, envelopeIds: ["res", "pre", "pro"] },
      { fromAccountId: "wise", toAccountId: "perso", amount: 1000, envelopeIds: ["vie"] },
    ]);
  });
  it("skips transfers to an account that no longer exists", () => {
    const lines = [{ envelopeId: "res", amount: 750 }, { envelopeId: "vie", amount: 1000 }];
    const result = proposalTransfers(receipt, lines, CAISSES, "wise", new Set(["wise", "perso"]));
    expect(result.map((t) => t.toAccountId)).toEqual(["perso"]);
  });
  it("has no transfer without a receiving account", () => {
    expect(proposalTransfers(receipt, [{ envelopeId: "res", amount: 750 }], CAISSES, null, KNOWN)).toEqual([]);
  });
  it("moves a tax payment from the reserve account to the paying account", () => {
    expect(proposalTransfers(tax, [{ envelopeId: "res", amount: 1234 }], CAISSES, "wise", KNOWN)).toEqual([
      { fromAccountId: "livret", toAccountId: "wise", amount: 1234, envelopeIds: ["res"] },
    ]);
  });
});

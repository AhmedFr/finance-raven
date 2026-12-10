import { describe, expect, it } from "vitest";
import { allocationsFromLines } from "./allocationsFromLines";
import type { ProposalSubject } from "./proposal.types";

describe("allocationsFromLines", () => {
  it("records split allocations and skips zero lines", () => {
    const subject: ProposalSubject = { request: { kind: "receipt", entryId: "e1", transactionId: "t1" }, label: "x", date: "2026-11-06", amount: 3000, fixedAccountId: "wise", entryId: "e1" };
    expect(allocationsFromLines(subject, [{ envelopeId: "res", amount: 750 }, { envelopeId: "imm", amount: 0 }])).toEqual([
      { envelopeId: "res", date: "2026-11-06", amount: 750, origin: "split", transactionId: "t1", entryId: "e1", taxPaymentRef: null },
    ]);
  });
  it("records a receipt without transaction", () => {
    const subject: ProposalSubject = { request: { kind: "receipt", entryId: "e1", transactionId: null }, label: "x", date: "2026-11-06", amount: 10, fixedAccountId: null, entryId: "e1" };
    expect(allocationsFromLines(subject, [{ envelopeId: "res", amount: 10 }])[0]).toMatchObject({ transactionId: null, entryId: "e1" });
  });
  it("records a tax payment as a negative allocation", () => {
    const subject: ProposalSubject = { request: { kind: "tax_payment", transactionId: "t2", ref: "urssaf:2026-Q3" }, label: "x", date: "2026-11-20", amount: 1234, fixedAccountId: "wise", entryId: null };
    expect(allocationsFromLines(subject, [{ envelopeId: "res", amount: 1234 }])).toEqual([
      { envelopeId: "res", date: "2026-11-20", amount: -1234, origin: "tax_payment", transactionId: "t2", entryId: null, taxPaymentRef: "urssaf:2026-Q3" },
    ]);
  });
});

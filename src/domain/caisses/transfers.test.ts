import { describe, expect, it } from "vitest";
import { groupTransfers, receiptMoves, taxPaymentMoves } from "./transfers";
import { env } from "./testing";

describe("receiptMoves", () => {
  const envs = [env("a", 0, { accountId: "A" }), env("b", 1, { accountId: "B" }), env("c", 2)];
  it("makes one move per positive line", () => {
    const moves = receiptMoves([{ envelopeId: "a", amount: 10 }, { envelopeId: "b", amount: 0 }, { envelopeId: "c", amount: 5 }], envs, "P");
    expect(moves).toEqual([
      { envelopeId: "a", fromAccountId: "P", toAccountId: "A", amount: 10 },
      { envelopeId: "c", fromAccountId: "P", toAccountId: null, amount: 5 },
    ]);
  });
});

describe("taxPaymentMoves", () => {
  it("moves the absolute amount from the reserve account", () => {
    expect(taxPaymentMoves(-1234, env("r", 0, { accountId: "R" }), "P")).toEqual([
      { envelopeId: "r", fromAccountId: "R", toAccountId: "P", amount: 1234 },
    ]);
  });
});

describe("groupTransfers", () => {
  it("groups by account pair, sums in cents and lists envelopes once", () => {
    const out = groupTransfers([
      { envelopeId: "a", fromAccountId: "P", toAccountId: "A", amount: 0.1 },
      { envelopeId: "b", fromAccountId: "P", toAccountId: "B", amount: 5 },
      { envelopeId: "a", fromAccountId: "P", toAccountId: "A", amount: 0.2 },
      { envelopeId: "c", fromAccountId: "P", toAccountId: "A", amount: 1 },
    ]);
    expect(out).toEqual([
      { fromAccountId: "P", toAccountId: "A", amount: 1.3, envelopeIds: ["a", "c"] },
      { fromAccountId: "P", toAccountId: "B", amount: 5, envelopeIds: ["b"] },
    ]);
  });
  it("drops null, same account and non positive moves", () => {
    expect(groupTransfers([
      { envelopeId: "a", fromAccountId: null, toAccountId: "A", amount: 5 },
      { envelopeId: "a", fromAccountId: "A", toAccountId: null, amount: 5 },
      { envelopeId: "a", fromAccountId: "A", toAccountId: "A", amount: 5 },
      { envelopeId: "a", fromAccountId: "A", toAccountId: "B", amount: 0 },
      { envelopeId: "a", fromAccountId: "A", toAccountId: "B", amount: -3 },
    ])).toEqual([]);
  });
  it("drops moves touching unknown accounts when a known set is given", () => {
    const moves = [
      { envelopeId: "a", fromAccountId: "P", toAccountId: "A", amount: 5 },
      { envelopeId: "b", fromAccountId: "P", toAccountId: "GONE", amount: 7 },
      { envelopeId: "c", fromAccountId: "GONE", toAccountId: "A", amount: 9 },
    ];
    expect(groupTransfers(moves, new Set(["P", "A"]))).toEqual([{ fromAccountId: "P", toAccountId: "A", amount: 5, envelopeIds: ["a"] }]);
    expect(groupTransfers(moves)).toHaveLength(3);
  });
});

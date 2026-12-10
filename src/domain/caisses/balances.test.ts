import { describe, expect, it } from "vitest";
import { envelopeBalances, totalAllocated } from "./balances";
import { alloc, env } from "./testing";

describe("envelopeBalances", () => {
  it("sums per envelope, with every envelope present", () => {
    const balances = envelopeBalances(
      [env("a", 0), env("b", 1)],
      [alloc({ envelopeId: "a", amount: 0.1 }), alloc({ envelopeId: "a", amount: 0.2 }), alloc({ envelopeId: "a", amount: -0.05 })],
    );
    expect(balances).toEqual({ a: 0.25, b: 0 });
  });
  it("ignores allocations of unknown envelopes", () => {
    expect(envelopeBalances([env("a", 0)], [alloc({ envelopeId: "x", amount: 5 })])).toEqual({ a: 0 });
  });
  it("totals all allocations in cents", () => {
    expect(totalAllocated([alloc({ amount: 0.1 }), alloc({ amount: 0.2 })])).toBe(0.3);
  });
});

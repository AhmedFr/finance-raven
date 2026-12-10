import { describe, expect, it } from "vitest";
import type { CaissesData, Envelope } from "../domain/caisses/caisses.types";
import { defaultCaisses } from "../domain/caisses";
import { withAllocationsAdded, withEnvelopeAdded, withEnvelopeMoved, withEnvelopeRemoved, withDismissed } from "./caissesOps";

const env = (id: string, priority: number, over: Partial<Envelope> = {}): Envelope => ({
  id, label: id, goal: null, targetDate: null, accountId: null, priority, kind: "epargne", ...over,
});

const data = (): CaissesData => ({
  ...defaultCaisses(),
  setupAt: "2026-11-01",
  envelopes: [env("a", 0, { kind: "reserve_fiscale" }), env("b", 1), env("c", 2)],
  allocations: [
    { id: "x1", envelopeId: "b", date: "2026-11-02", amount: 10, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null },
    { id: "x2", envelopeId: "c", date: "2026-11-02", amount: 5, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null },
  ],
  rule: {
    steps: [
      { kind: "percent_of_gross", envelopeId: "a", percent: 20 },
      { kind: "fixed", envelopeId: "b", amount: 100 },
      { kind: "remainder", shares: [{ envelopeId: "b", percent: 50, capAtGoal: false }, { envelopeId: "c", percent: 50, capAtGoal: true }] },
    ],
  },
});

describe("withEnvelopeAdded", () => {
  it("gives priority max + 1 and rounds the goal", () => {
    const { data: next, envelope } = withEnvelopeAdded(data(), { label: "N", goal: 10.005, targetDate: null, accountId: null, kind: "epargne" });
    expect(envelope.priority).toBe(3);
    expect(envelope.goal).toBe(10.01);
    expect(next.envelopes).toHaveLength(4);
  });
  it("starts at 0 on an empty list", () => {
    const { envelope } = withEnvelopeAdded(defaultCaisses(), { label: "N", goal: null, targetDate: null, accountId: null, kind: "epargne" });
    expect(envelope.priority).toBe(0);
  });
});

describe("withEnvelopeRemoved", () => {
  it("removes allocations and strips the rule", () => {
    const next = withEnvelopeRemoved(data(), "b");
    expect(next.envelopes.map((e) => e.id)).toEqual(["a", "c"]);
    expect(next.allocations.map((a) => a.id)).toEqual(["x2"]);
    expect(next.rule.steps).toEqual([
      { kind: "percent_of_gross", envelopeId: "a", percent: 20 },
      { kind: "remainder", shares: [{ envelopeId: "c", percent: 50, capAtGoal: true }] },
    ]);
  });
});

describe("withEnvelopeMoved", () => {
  it("swaps with the neighbour and renumbers", () => {
    const next = withEnvelopeMoved(data(), "c", -1);
    expect(Object.fromEntries(next.envelopes.map((e) => [e.id, e.priority]))).toEqual({ a: 0, b: 2, c: 1 });
  });
  it("renumbers gaps", () => {
    const gapped = { ...data(), envelopes: [env("a", 0), env("b", 5), env("c", 9)] };
    const next = withEnvelopeMoved(gapped, "a", 1);
    expect(Object.fromEntries(next.envelopes.map((e) => [e.id, e.priority]))).toEqual({ a: 1, b: 0, c: 2 });
  });
  it("does nothing at the edges or for unknown ids", () => {
    const d = data();
    expect(withEnvelopeMoved(d, "a", -1)).toBe(d);
    expect(withEnvelopeMoved(d, "c", 1)).toBe(d);
    expect(withEnvelopeMoved(d, "zz", 1)).toBe(d);
  });
});

describe("withAllocationsAdded", () => {
  it("rounds amounts to the cent and ignores unknown envelopes", () => {
    const base = { origin: "split" as const, date: "2026-11-06", transactionId: null, entryId: null, taxPaymentRef: null };
    const { added } = withAllocationsAdded(data(), [{ ...base, envelopeId: "a", amount: 33.336 }, { ...base, envelopeId: "ghost", amount: 1 }]);
    expect(added).toHaveLength(1);
    expect(added[0].amount).toBe(33.34);
    expect(added[0].id).toBeTruthy();
  });
});

describe("withDismissed", () => {
  it("adds a key once", () => {
    const once = withDismissed(data(), "k");
    expect(withDismissed(once, "k")).toBe(once);
    expect(once.dismissed).toEqual(["k"]);
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "./appStore";
import { initialState } from "./defaults";
import type { EnvelopeInput } from "./appStore.types";

const store = () => useAppStore.getState();
const input = (over: Partial<EnvelopeInput> = {}): EnvelopeInput => ({
  label: "Voyage", goal: null, targetDate: null, accountId: null, kind: "epargne", ...over,
});
const alloc = (envelopeId: string, amount: number) => ({
  envelopeId, amount, date: "2026-11-06", origin: "manual" as const, transactionId: null, entryId: null, taxPaymentRef: null,
});

beforeEach(() => useAppStore.setState(initialState("2026-11-01")));

describe("setupCaisses", () => {
  it("sets up once", () => {
    expect(store().setupCaisses("2026-11-01")).toBe(true);
    const first = store().caisses.envelopes.map((e) => e.id);
    expect(first.length).toBeGreaterThan(0);
    expect(store().caisses.setupAt).toBe("2026-11-01");
    expect(store().setupCaisses("2026-12-01")).toBe(false);
    expect(store().caisses.envelopes.map((e) => e.id)).toEqual(first);
    expect(store().caisses.setupAt).toBe("2026-11-01");
  });
});

describe("envelopes", () => {
  beforeEach(() => store().setupCaisses("2026-11-01"));

  it("adds with the next priority and updates", () => {
    const count = store().caisses.envelopes.length;
    const e = store().addEnvelope(input());
    expect(e.priority).toBe(count);
    store().updateEnvelope(e.id, { label: "Vacances", goal: 120.456 });
    expect(store().caisses.envelopes.find((x) => x.id === e.id)).toMatchObject({ label: "Vacances", goal: 120.46 });
  });

  it("removes an envelope with its allocations and rule steps", () => {
    const e = store().addEnvelope(input());
    const other = store().caisses.envelopes[0];
    store().addAllocations([alloc(e.id, 10), alloc(other.id, 20)]);
    store().setSplitRule({ steps: [{ kind: "fixed", envelopeId: e.id, amount: 5 }, { kind: "percent_of_gross", envelopeId: other.id, percent: 10 }] });
    store().removeEnvelope(e.id);
    expect(store().caisses.envelopes.some((x) => x.id === e.id)).toBe(false);
    expect(store().caisses.allocations).toHaveLength(1);
    expect(store().caisses.rule.steps).toEqual([{ kind: "percent_of_gross", envelopeId: other.id, percent: 10 }]);
  });

  it("moves up and down and renumbers", () => {
    const [a, b] = store().caisses.envelopes;
    store().moveEnvelope(b.id, -1);
    const byId = (id: string) => store().caisses.envelopes.find((x) => x.id === id)?.priority;
    expect(byId(b.id)).toBe(0);
    expect(byId(a.id)).toBe(1);
    store().moveEnvelope(b.id, 1);
    expect(byId(b.id)).toBe(1);
    expect(store().caisses.envelopes.map((x) => x.priority).sort()).toEqual([0, 1, 2, 3, 4]);
  });
});

describe("allocations and settings", () => {
  beforeEach(() => store().setupCaisses("2026-11-01"));

  it("adds rounded allocations and removes one", () => {
    const id = store().caisses.envelopes[0].id;
    const added = store().addAllocations([alloc(id, 10.126), alloc(id, 5)]);
    expect(added.map((a) => a.amount)).toEqual([10.13, 5]);
    expect(new Set(added.map((a) => a.id)).size).toBe(2);
    store().removeAllocation(added[0].id);
    expect(store().caisses.allocations).toEqual([added[1]]);
  });

  it("sets the track date and dismisses a proposal once", () => {
    store().setTrackFrom("2026-10-01");
    expect(store().caisses.trackFrom).toBe("2026-10-01");
    store().setTrackFrom(null);
    expect(store().caisses.trackFrom).toBeNull();
    store().dismissProposal("k");
    store().dismissProposal("k");
    expect(store().caisses.dismissed).toEqual(["k"]);
  });
});

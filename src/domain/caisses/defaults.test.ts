import { describe, expect, it } from "vitest";
import { createDefaultSetup, defaultCaisses } from "./defaults";
import { hasOrphanCaisses } from "./integrity";
import { alloc } from "./testing";

const counter = () => { let n = 0; return () => `id-${n++}`; };

describe("defaultCaisses", () => {
  it("is empty and not set up", () => {
    expect(defaultCaisses()).toEqual({ setupAt: null, trackFrom: null, envelopes: [], allocations: [], rule: { steps: [] }, dismissed: [] });
  });
});

describe("createDefaultSetup", () => {
  const setup = createDefaultSetup("2026-12-10", counter());
  it("creates five envelopes in order with empty goals", () => {
    expect(setup.setupAt).toBe("2026-12-10");
    expect(setup.trackFrom).toBe("2026-12-10");
    expect(setup.envelopes.map((e) => [e.label, e.kind, e.priority])).toEqual([
      ["Réserve fiscale", "reserve_fiscale", 0],
      ["Vie courante", "vie_courante", 1],
      ["Précaution", "epargne", 2],
      ["Projets", "epargne", 3],
      ["Achat immobilier", "epargne", 4],
    ]);
    expect(setup.envelopes.every((e) => e.goal === null && e.targetDate === null && e.accountId === null)).toBe(true);
    expect(new Set(setup.envelopes.map((e) => e.id)).size).toBe(5);
  });
  it("builds a zero rule skeleton", () => {
    const [r, v, p, q, s] = setup.envelopes;
    expect(setup.rule.steps).toEqual([
      { kind: "percent_of_gross", envelopeId: r.id, percent: 0 },
      { kind: "fixed", envelopeId: v.id, amount: 0 },
      { kind: "remainder", shares: [p, q, s].map((e) => ({ envelopeId: e.id, percent: 0, capAtGoal: true })) },
    ]);
  });
});

describe("hasOrphanCaisses", () => {
  const base = { ...defaultCaisses(), ...createDefaultSetup("2026-12-10", counter()) };
  it("is false for a consistent setup", () => {
    expect(hasOrphanCaisses(base)).toBe(false);
    expect(hasOrphanCaisses(defaultCaisses())).toBe(false);
  });
  it("detects an unknown envelope in allocations, steps and shares", () => {
    expect(hasOrphanCaisses({ ...base, allocations: [alloc({ envelopeId: "ghost" })] })).toBe(true);
    expect(hasOrphanCaisses({ ...base, rule: { steps: [{ kind: "fixed", envelopeId: "ghost", amount: 1 }] } })).toBe(true);
    expect(hasOrphanCaisses({ ...base, rule: { steps: [{ kind: "remainder", shares: [{ envelopeId: "ghost", percent: 1, capAtGoal: false }] }] } })).toBe(true);
  });
});

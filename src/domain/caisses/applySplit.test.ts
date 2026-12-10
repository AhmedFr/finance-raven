import { describe, expect, it } from "vitest";
import type { Envelope, SplitRule } from "./caisses.types";
import { applySplit } from "./applySplit";
import { createDefaultSetup } from "./defaults";
import { env } from "./testing";

const envs: Envelope[] = [env("r", 0, { kind: "reserve_fiscale" }), env("v", 1, { kind: "vie_courante" }), env("p", 2), env("q", 3), env("s", 4)];
const sum = (r: ReturnType<typeof applySplit>) => r.lines.reduce((t, l) => t + Math.round(l.amount * 100), 0);
const amountOf = (r: ReturnType<typeof applySplit>, id: string) => r.lines.find((l) => l.envelopeId === id)?.amount;
const split = (gross: number, rule: SplitRule, balances: Record<string, number> = {}, list = envs) =>
  applySplit({ gross, rule, envelopes: list, balances });
const shares = (...s: Array<[string, number, boolean?]>): SplitRule => ({
  steps: [{ kind: "remainder", shares: s.map(([envelopeId, percent, capAtGoal]) => ({ envelopeId, percent, capAtGoal: capAtGoal ?? false })) }],
});

describe("applySplit basics", () => {
  it("applies a percent of gross", () => {
    const r = split(1000, { steps: [{ kind: "percent_of_gross", envelopeId: "r", percent: 25 }] });
    expect(r.lines).toEqual([{ envelopeId: "r", amount: 250, step: "percent_of_gross", capped: false }]);
    expect(r.unallocated).toBe(750);
  });
  it("applies a fixed amount", () => {
    const r = split(1000, { steps: [{ kind: "fixed", envelopeId: "v", amount: 400 }] });
    expect(r.lines[0].amount).toBe(400);
    expect(r.unallocated).toBe(600);
  });
  it("caps a fixed amount to what remains", () => {
    const r = split(300, { steps: [{ kind: "fixed", envelopeId: "v", amount: 1000 }] });
    expect(r.lines[0].amount).toBe(300);
    expect(r.unallocated).toBe(0);
  });
  it("gives the remainder shares the rest", () => {
    const r = split(1000, { steps: [{ kind: "percent_of_gross", envelopeId: "r", percent: 20 }, ...shares(["p", 50], ["q", 50]).steps] });
    expect(amountOf(r, "p")).toBe(400);
    expect(amountOf(r, "q")).toBe(400);
    expect(r.unallocated).toBe(0);
  });
  it("returns everything unallocated for zero or negative gross", () => {
    const rule = shares(["p", 100]);
    expect(split(0, rule)).toEqual({ gross: 0, lines: [], unallocated: 0 });
    expect(split(-50, rule)).toEqual({ gross: -50, lines: [], unallocated: -50 });
  });
  it("leaves everything unallocated with an empty rule", () => {
    expect(split(100, { steps: [] })).toEqual({ gross: 100, lines: [], unallocated: 100 });
  });
  it("clamps percents out of range", () => {
    const r = split(100, { steps: [{ kind: "percent_of_gross", envelopeId: "r", percent: 150 }, { kind: "fixed", envelopeId: "v", amount: -5 }] });
    expect(amountOf(r, "r")).toBe(100);
    expect(amountOf(r, "v")).toBe(0);
  });
  it("drops unknown envelope ids and gives nothing to them", () => {
    const r = split(100, { steps: [{ kind: "percent_of_gross", envelopeId: "nope", percent: 50 }, ...shares(["ghost", 50], ["p", 50]).steps] });
    expect(r.lines.map((l) => l.envelopeId)).toEqual(["p"]);
    expect(r.lines[0].amount).toBe(50);
    expect(r.unallocated).toBe(50);
  });
  it("merges lines by envelope and keeps the first step kind", () => {
    const r = split(100, { steps: [{ kind: "percent_of_gross", envelopeId: "p", percent: 10 }, ...shares(["p", 100]).steps] });
    expect(r.lines).toEqual([{ envelopeId: "p", amount: 100, step: "percent_of_gross", capped: false }]);
  });
  it("orders shares by envelope priority", () => {
    const r = split(100, shares(["q", 30], ["p", 70]));
    expect(r.lines.map((l) => l.envelopeId)).toEqual(["p", "q"]);
  });
});

describe("applySplit caps", () => {
  const capped = (goalP: number, balanceP = 0) =>
    split(1000, shares(["p", 60, true], ["q", 40]), { p: balanceP }, [env("p", 0, { goal: goalP }), env("q", 1)]);
  it("passes the overflow to the next share", () => {
    const r = capped(500);
    expect(amountOf(r, "p")).toBe(500);
    expect(amountOf(r, "q")).toBe(500);
    expect(r.lines[0].capped).toBe(true);
    expect(r.lines[1].capped).toBe(false);
    expect(r.unallocated).toBe(0);
  });
  it("accounts for the existing balance", () => {
    expect(amountOf(capped(700, 400), "p")).toBe(300);
  });
  it("gives nothing when the goal is already reached", () => {
    const r = capped(500, 900);
    expect(amountOf(r, "p")).toBe(0);
    expect(amountOf(r, "q")).toBe(1000);
  });
  it("leaves the carry unallocated when the last share is full", () => {
    const r = split(1000, shares(["p", 100, true]), {}, [env("p", 0, { goal: 300 })]);
    expect(amountOf(r, "p")).toBe(300);
    expect(r.unallocated).toBe(700);
  });
  it("ignores the cap when there is no goal", () => {
    const r = split(100, shares(["p", 100, true]), {}, [env("p", 0)]);
    expect(amountOf(r, "p")).toBe(100);
  });
  it("counts what an earlier step already gave", () => {
    const r = split(
      1000,
      { steps: [{ kind: "fixed", envelopeId: "p", amount: 200 }, ...shares(["p", 100, true]).steps] },
      {},
      [env("p", 0, { goal: 500 })],
    );
    expect(amountOf(r, "p")).toBe(500);
    expect(r.unallocated).toBe(500);
  });
});

describe("applySplit rounding", () => {
  const third = shares(["p", 33.33], ["q", 33.33], ["s", 33.34]);
  it.each([0.01, 100.01, 333.33, 1e6])("keeps the invariant for %s", (gross) => {
    const r = split(gross, third);
    expect(sum(r) + Math.round(r.unallocated * 100)).toBe(Math.round(gross * 100));
    expect(r.lines.every((l) => l.amount >= 0)).toBe(true);
  });
  it("splits 0.01 whole to the largest fraction", () => {
    const r = split(0.01, third);
    expect(r.lines.map((l) => l.amount)).toEqual([0, 0, 0.01]);
  });
  it("splits 100.01 exactly", () => {
    const r = split(100.01, third);
    expect(r.lines.map((l) => l.amount)).toEqual([33.33, 33.33, 33.35]);
    expect(r.unallocated).toBe(0);
  });
  it("keeps the invariant on a loop of inputs", () => {
    const rule: SplitRule = {
      steps: [{ kind: "percent_of_gross", envelopeId: "r", percent: 17.5 }, { kind: "fixed", envelopeId: "v", amount: 333.33 }, ...shares(["p", 33.33, true], ["q", 33.33], ["s", 33.34]).steps],
    };
    const list = [env("r", 0), env("v", 1), env("p", 2, { goal: 777.77 }), env("q", 3), env("s", 4)];
    for (let i = 0; i < 400; i++) {
      const gross = Math.round(((i * 7919) % 500000) + (i % 100)) / 100;
      const r = split(gross, rule, { p: (i % 5) * 100 }, list);
      expect(sum(r) + Math.round(r.unallocated * 100)).toBe(Math.round(gross * 100));
      expect(r.lines.every((l) => l.amount >= 0)).toBe(true);
    }
  });
  it("scales shares summing over 100", () => {
    const r = split(100, shares(["p", 100], ["q", 100]));
    expect(amountOf(r, "p")).toBe(50);
    expect(amountOf(r, "q")).toBe(50);
    expect(r.unallocated).toBe(0);
  });
  it("leaves the unshared part unallocated under 100", () => {
    const r = split(100, shares(["p", 30], ["q", 30]));
    expect(sum(r)).toBe(6000);
    expect(r.unallocated).toBe(40);
  });
});

describe("applySplit e2e numbers", () => {
  it("splits the 3000 euro mission", () => {
    const setup = createDefaultSetup("2026-11-01", (() => { let n = 0; return () => `id${n++}`; })());
    const [reserve, living, precaution, projects] = setup.envelopes;
    const list = setup.envelopes.map((e) => (e.id === precaution.id ? { ...e, goal: 500 } : e));
    const rule: SplitRule = {
      steps: [
        { kind: "percent_of_gross", envelopeId: reserve.id, percent: 25 },
        { kind: "fixed", envelopeId: living.id, amount: 1000 },
        { kind: "remainder", shares: [
          { envelopeId: precaution.id, percent: 60, capAtGoal: true },
          { envelopeId: projects.id, percent: 40, capAtGoal: false },
          { envelopeId: setup.envelopes[4].id, percent: 0, capAtGoal: true },
        ] },
      ],
    };
    const r = applySplit({ gross: 3000, rule, envelopes: list, balances: {} });
    expect(r.lines.map((l) => l.amount)).toEqual([750, 1000, 500, 750, 0]);
    expect(r.unallocated).toBe(0);
  });
});

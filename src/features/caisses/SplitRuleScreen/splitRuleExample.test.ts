import { describe, expect, it } from "vitest";
import type { Envelope, SplitRule } from "../../../domain/caisses";
import { computeExample } from "./splitRuleExample";

const envelopes: Envelope[] = [
  { id: "r", label: "Réserve fiscale", goal: null, targetDate: null, accountId: null, priority: 0, kind: "reserve_fiscale" },
  { id: "p", label: "Précaution", goal: 100, targetDate: null, accountId: null, priority: 1, kind: "epargne" },
];
const rule: SplitRule = {
  steps: [
    { kind: "percent_of_gross", envelopeId: "r", percent: 25 },
    { kind: "remainder", shares: [{ envelopeId: "p", percent: 100, capAtGoal: true }] },
  ],
};

describe("computeExample", () => {
  it("labels the lines and keeps what is left unallocated", () => {
    const out = computeExample("1000", rule, envelopes, { r: 0, p: 0 });
    expect(out.lines.map((l) => [l.label, l.amount])).toEqual([["Réserve fiscale", 250], ["Précaution", 100]]);
    expect(out.lines[1].capped).toBe(true);
    expect(out.unallocated).toBe(650);
  });

  it("gives zero lines for an empty or invalid gross", () => {
    for (const text of ["", "abc", "-5"]) {
      const out = computeExample(text, rule, envelopes, {});
      expect(out.lines.every((l) => l.amount === 0)).toBe(true);
      expect(out.unallocated).toBe(0);
    }
  });
});

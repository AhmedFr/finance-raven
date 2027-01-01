import { beforeAll, describe, expect, it } from "vitest";
import rules from "modele-social";
import { bestSplit } from "./bestSplit";
import { ASSUMPTION_SETS } from "./scenarios.constants";
import { definitionOf } from "./simulate";
import { createEngine, createSocialModel } from "./socialModel";
import type { SocialModel } from "./social.types";
import type { SimulationInput, SplitOption } from "./statuses.types";

const BASE: SimulationInput = {
  year: 2026, revenue: 80000, annualCharges: 5000, salaryShare: 0.5, dividendShare: 0.5,
  fiscalParts: 1, otherHouseholdIncome: 0, microActivity: "bnc_ssi", microTax: "bareme", vflRate: 2.2,
};
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

let social: SocialModel;
beforeAll(() => {
  social = createSocialModel(createEngine(rules), 2026);
});

const netAt = (option: SplitOption, input: SimulationInput, salaryShare: number, dividendShare: number) =>
  definitionOf(option).run({ input: { ...input, salaryShare, dividendShare }, set: ASSUMPTION_SETS[1], social }).netInPocket;

describe.each<[SplitOption, Partial<SimulationInput>]>([
  ["eurl_is", {}],
  ["sasu_is", {}],
  ["eurl_is", { revenue: 45000, fiscalParts: 2, otherHouseholdIncome: 20000, microActivity: "bnc_cipav" }],
  ["sasu_is", { revenue: 150000, otherHouseholdIncome: 30000 }],
])("best split %s %o", (option, over) => {
  it("is never below any point of a 5 % grid of both shares", () => {
    const input = { ...BASE, ...over };
    const found = bestSplit(option, input, social);
    let top = Number.NEGATIVE_INFINITY;
    for (const s of STEPS) for (const d of STEPS) top = Math.max(top, netAt(option, input, s, d));
    expect(netAt(option, input, found.salaryShare, found.dividendShare)).toBeGreaterThanOrEqual(top - 0.5);
    expect(found.result.netInPocket.mid).toBe(Math.round(netAt(option, input, found.salaryShare, found.dividendShare)));
  }, 120000);
});

describe("ties", () => {
  it("prefers more salary when every split gives the same net", () => {
    const found = bestSplit("sasu_is", { ...BASE, revenue: 0, annualCharges: 0 }, social);
    expect(found.salaryShare).toBe(1);
  });
});

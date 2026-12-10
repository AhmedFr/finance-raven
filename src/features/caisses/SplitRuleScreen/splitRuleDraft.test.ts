import { describe, expect, it } from "vitest";
import type { SplitRule } from "../../../domain/caisses";
import { draftToRule, ruleToDraft, sharesTotal, unreadableFields } from "./splitRuleDraft";

const rule: SplitRule = {
  steps: [
    { kind: "percent_of_gross", envelopeId: "r", percent: 25 },
    { kind: "fixed", envelopeId: "v", amount: 1000 },
    { kind: "remainder", shares: [{ envelopeId: "p", percent: 60, capAtGoal: true }, { envelopeId: "j", percent: 40, capAtGoal: false }] },
  ],
};

describe("splitRuleDraft", () => {
  it("round trips a full rule", () => {
    expect(draftToRule(ruleToDraft(rule))).toEqual(rule);
  });

  it("turns an empty rule into an empty draft and back", () => {
    const draft = ruleToDraft({ steps: [] });
    expect(draft).toEqual({ reserveEnvelopeId: "", reservePercent: "0", fixedEnvelopeId: "", fixedAmount: "0", shares: [], trackFrom: "" });
    expect(draftToRule(draft)).toEqual({ steps: [] });
  });

  it("accepts decimal commas and reads unparsable numbers as 0", () => {
    const draft = { ...ruleToDraft(rule), reservePercent: "12,5", fixedAmount: "abc" };
    const out = draftToRule(draft);
    expect(out.steps[0]).toMatchObject({ percent: 12.5 });
    expect(out.steps[1]).toMatchObject({ amount: 0 });
    expect(unreadableFields(draft)).toEqual(["Le montant fixe n'est pas un nombre."]);
  });

  it("carries the start date and flags an invalid one", () => {
    expect(ruleToDraft(rule, "2026-11-01").trackFrom).toBe("2026-11-01");
    expect(unreadableFields({ ...ruleToDraft(rule), trackFrom: "01/11/2026" })).toEqual(["La date de départ de la répartition n'est pas valide."]);
    expect(unreadableFields({ ...ruleToDraft(rule), trackFrom: "" })).toEqual([]);
  });

  it("totals the remainder shares to the cent", () => {
    expect(sharesTotal(ruleToDraft(rule).shares)).toBe(100);
    expect(sharesTotal([{ envelopeId: "a", percent: "33,33", capAtGoal: true }, { envelopeId: "b", percent: "33,34", capAtGoal: true }])).toBe(66.67);
  });
});

import { describe, expect, it } from "vitest";
import type { SplitRule } from "./caisses.types";
import { isRuleEmpty, validateSplitRule } from "./validateSplitRule";
import { env } from "./testing";

const envs = [env("a", 0), env("b", 1)];
const codes = (rule: SplitRule) => validateSplitRule(rule, envs).map((i) => [i.code, i.stepIndex]);

describe("validateSplitRule", () => {
  it("accepts a valid rule", () => {
    const rule: SplitRule = { steps: [{ kind: "percent_of_gross", envelopeId: "a", percent: 20 }, { kind: "remainder", shares: [{ envelopeId: "b", percent: 100, capAtGoal: false }] }] };
    expect(validateSplitRule(rule, envs)).toEqual([]);
  });
  it("flags unknown envelopes", () => {
    expect(codes({ steps: [{ kind: "fixed", envelopeId: "x", amount: 1 }] })).toEqual([["unknown_envelope", 0]]);
    expect(codes({ steps: [{ kind: "remainder", shares: [{ envelopeId: "x", percent: 10, capAtGoal: false }] }] })).toEqual([["unknown_envelope", 0]]);
  });
  it("flags percents out of range", () => {
    expect(codes({ steps: [{ kind: "percent_of_gross", envelopeId: "a", percent: 101 }] })).toEqual([["percent_out_of_range", 0]]);
    expect(codes({ steps: [{ kind: "percent_of_gross", envelopeId: "a", percent: -1 }] })).toEqual([["percent_out_of_range", 0]]);
  });
  it("flags negative fixed amounts", () => {
    const issues = validateSplitRule({ steps: [{ kind: "fixed", envelopeId: "a", amount: -1 }] }, envs);
    expect(issues[0].code).toBe("negative_amount");
    expect(issues[0].message).toContain("négatif");
  });
  it("flags shares over 100 percent", () => {
    const shares = [{ envelopeId: "a", percent: 60, capAtGoal: false }, { envelopeId: "b", percent: 50, capAtGoal: false }];
    expect(codes({ steps: [{ kind: "remainder", shares }] })).toEqual([["shares_over_100", 0]]);
  });
  it("flags a second remainder step", () => {
    const step = { kind: "remainder" as const, shares: [] };
    expect(codes({ steps: [step, step] })).toEqual([["duplicate_remainder", 1]]);
  });
  it("flags the same envelope twice in a remainder", () => {
    const share = { envelopeId: "a", percent: 10, capAtGoal: false };
    expect(codes({ steps: [{ kind: "remainder", shares: [share, share] }] })).toEqual([["duplicate_share", 0]]);
  });
});

describe("isRuleEmpty", () => {
  it("is empty without steps or with zeros only", () => {
    expect(isRuleEmpty({ steps: [] })).toBe(true);
    expect(isRuleEmpty({ steps: [
      { kind: "percent_of_gross", envelopeId: "a", percent: 0 },
      { kind: "fixed", envelopeId: "a", amount: 0 },
      { kind: "remainder", shares: [{ envelopeId: "a", percent: 0, capAtGoal: true }] },
    ] })).toBe(true);
  });
  it("is not empty when a step moves money", () => {
    expect(isRuleEmpty({ steps: [{ kind: "fixed", envelopeId: "a", amount: 1 }] })).toBe(false);
    expect(isRuleEmpty({ steps: [{ kind: "remainder", shares: [{ envelopeId: "a", percent: 5, capAtGoal: true }] }] })).toBe(false);
  });
});

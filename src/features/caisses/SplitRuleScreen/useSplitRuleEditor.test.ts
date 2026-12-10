import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { SplitRule } from "../../../domain/caisses";
import { envelope } from "../testing/caissesFixtures";
import { useSplitRuleEditor } from "./useSplitRuleEditor";

const envelopes = [
  envelope({ id: "r", label: "Réserve fiscale", kind: "reserve_fiscale", priority: 0 }),
  envelope({ id: "p", label: "Précaution", priority: 1 }),
  envelope({ id: "j", label: "Projets", priority: 2 }),
];
const rule: SplitRule = {
  steps: [
    { kind: "percent_of_gross", envelopeId: "r", percent: 25 },
    { kind: "remainder", shares: [{ envelopeId: "p", percent: 100, capAtGoal: true }] },
  ],
};
const setup = () => renderHook(() => useSplitRuleEditor(rule, { envelopes, balances: {}, trackFrom: "2026-11-01" }));

describe("useSplitRuleEditor", () => {
  it("starts valid with the stored rule and a zero example", () => {
    const { result } = setup();
    expect(result.current.issues).toEqual([]);
    expect(result.current.rule).toEqual(rule);
    expect(result.current.example.unallocated).toBe(0);
  });

  it("keeps the start date in the draft and flags an invalid one", () => {
    const { result } = setup();
    expect(result.current.draft.trackFrom).toBe("2026-11-01");
    act(() => result.current.patch({ trackFrom: "demain" }));
    expect(result.current.issues).toContain("La date de départ de la répartition n'est pas valide.");
  });

  it("recomputes the example from the draft rule", () => {
    const { result } = setup();
    act(() => result.current.setGross("1000"));
    act(() => result.current.patch({ reservePercent: "10" }));
    expect(result.current.example.lines.map((l) => l.amount)).toEqual([100, 900]);
  });

  it("flags unreadable numbers, over 100 percent and unknown envelopes", () => {
    const { result } = setup();
    act(() => result.current.patch({ reservePercent: "abc" }));
    expect(result.current.issues).toContain("Le pourcentage du brut n'est pas un nombre.");
    act(() => result.current.patch({ reservePercent: "25" }));
    act(() => result.current.patchShare(0, { percent: "120" }));
    expect(result.current.issues.length).toBeGreaterThan(0);
    act(() => result.current.patchShare(0, { percent: "100", envelopeId: "zzz" }));
    expect(result.current.issues.length).toBeGreaterThan(0);
  });

  it("adds a share on a free savings envelope with the cap on", () => {
    const { result } = setup();
    act(() => result.current.addShare());
    expect(result.current.draft.shares[1]).toEqual({ envelopeId: "j", percent: "0", capAtGoal: true });
    expect(result.current.total).toBe(100);
    act(() => result.current.removeShare(1));
    expect(result.current.draft.shares).toHaveLength(1);
  });
});

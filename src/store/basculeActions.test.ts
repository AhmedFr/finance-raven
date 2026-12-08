import { beforeEach, describe, expect, it } from "vitest";
import { makeActivity, makeSegment } from "../domain/testing/fixtures";
import { useAppStore } from "./appStore";
import { initialState } from "./defaults";

const store = () => useAppStore.getState();
const segInput = (over = {}) => {
  const { id: _id, ...rest } = makeSegment(over);
  return rest;
};

const known = (id: string) => ({ id, name: id, currency: "EUR" as const, zone: "FR" as const });

beforeEach(() => useAppStore.setState({ ...initialState("2026-10-09"), sources: [known("s1"), known("s2")] }));

describe("bascule scenarios and misc", () => {
  it("creates a scenario with defaults then patches it", () => {
    store().updateScenario(2027, { salaryShare: 0.7 });
    expect(store().bascule.scenarios).toEqual([{
      year: 2027, revenueOverride: null, annualCharges: null, salaryShare: 0.7, dividendShare: 0.5,
      fiscalParts: null, otherHouseholdIncome: null,
    }]);
    store().updateScenario(2027, { revenueOverride: 50000 });
    expect(store().bascule.scenarios).toHaveLength(1);
    expect(store().bascule.scenarios[0].revenueOverride).toBe(50000);
  });

  it("manages questions, charges, meeting date and goals", () => {
    const q = store().addQuestion("Question ?");
    store().updateQuestion(q.id, { answer: "Oui" });
    expect(store().bascule.questions.at(-1)).toEqual({ id: q.id, text: "Question ?", answer: "Oui" });
    store().removeQuestion(q.id);
    expect(store().bascule.questions).toHaveLength(6);
    const c = store().addCharge({ year: 2026, label: "Logiciels", amount: 600 });
    store().updateCharge(c.id, { amount: 700 });
    expect(store().bascule.charges[0].amount).toBe(700);
    store().removeCharge(c.id);
    expect(store().bascule.charges).toEqual([]);
    store().setAccountantMeetingDate("2027-03-20");
    store().setGoals("Mes objectifs");
    expect(store().bascule.accountantMeetingDate).toBe("2027-03-20");
    expect(store().bascule.goals).toBe("Mes objectifs");
  });

  it("manages activities", () => {
    const { id: _id, ...input } = makeActivity({ label: "Formation" });
    const a = store().addActivity(input);
    store().updateActivity(a.id, { status: "idee" });
    expect(store().bascule.activities[0].status).toBe("idee");
    store().removeActivity(a.id);
    expect(store().bascule.activities).toEqual([]);
  });
});

describe("bascule projections", () => {
  it("creates a projection on first segment and removes it when empty", () => {
    const seg = store().addProjectionSegment("s1", segInput());
    expect(store().bascule.projections).toEqual([{ sourceId: "s1", lagMonths: 0, segments: [seg] }]);
    store().updateProjectionSegment("s1", seg.id, { monthlyAmount: 2000 });
    expect(store().bascule.projections[0].segments[0].monthlyAmount).toBe(2000);
    store().removeProjectionSegment("s1", seg.id);
    expect(store().bascule.projections).toEqual([]);
  });

  it("keeps the projection while segments remain", () => {
    const a = store().addProjectionSegment("s1", segInput());
    store().addProjectionSegment("s1", segInput());
    store().removeProjectionSegment("s1", a.id);
    expect(store().bascule.projections[0].segments).toHaveLength(1);
  });

  it("sets the lag and creates an empty projection when missing", () => {
    store().setProjectionLag("s2", 1);
    expect(store().bascule.projections).toEqual([{ sourceId: "s2", lagMonths: 1, segments: [] }]);
    store().setProjectionLag("s2", 0);
    expect(store().bascule.projections[0].lagMonths).toBe(0);
  });

  it("ignores projection segments and lags for unknown sources", () => {
    store().addProjectionSegment("ghost", segInput());
    store().setProjectionLag("ghost", 1);
    expect(store().bascule.projections).toEqual([]);
  });

  it("removeSource cleans projections and activity links", () => {
    const s = store().addSource({ name: "Client", currency: "EUR", zone: "FR" });
    const keep = store().addSource({ name: "Autre", currency: "EUR", zone: "FR" });
    store().addProjectionSegment(s.id, segInput());
    store().addProjectionSegment(keep.id, segInput());
    const { id: _id, ...input } = makeActivity({ sourceIds: [s.id, keep.id] });
    store().addActivity(input);
    expect(store().removeSource(s.id)).toBe(true);
    expect(store().bascule.projections.map((p) => p.sourceId)).toEqual([keep.id]);
    expect(store().bascule.activities[0].sourceIds).toEqual([keep.id]);
  });

  it("resetAll restores the default bascule", () => {
    store().setGoals("x");
    store().resetAll();
    expect(store().bascule.goals).toBe("");
    expect(store().bascule.questions).toHaveLength(6);
  });
});

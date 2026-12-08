import { describe, expect, it } from "vitest";
import { undeclaredActivities } from "../domain/activities/activities";
import { buildDemoData } from "./demo";

describe("buildDemoData", () => {
  const data = buildDemoData("2026-10-09");

  it("adds the generic bascule demo", () => {
    expect(data.bascule.activities.map((a) => a.label)).toEqual(["Développement web", "Formation", "Location de matériel"]);
    expect(data.bascule.charges).toEqual([{ id: "demo-charge-software", year: 2026, label: "Logiciels", amount: 600 }]);
    expect(data.bascule.accountantMeetingDate).toBe("2027-03-20");
    const acme = data.bascule.projections.find((p) => p.sourceId === "demo-acme");
    expect(acme?.lagMonths).toBe(1);
    expect(acme?.segments.map((s) => [s.to, s.monthlyAmount])).toEqual([["2027-02-10", 5200], [null, 7800]]);
    expect(acme?.segments[1].from).toBe("2027-02-11");
  });

  it("references only demo sources", () => {
    const ids = new Set(data.sources.map((s) => s.id));
    const refs = [...data.bascule.projections.map((p) => p.sourceId), ...data.bascule.activities.flatMap((a) => a.sourceIds)];
    expect(refs.every((id) => ids.has(id))).toBe(true);
  });

  it("has no undeclared activity with linked sources", () => {
    expect(undeclaredActivities(data.bascule.activities)).toEqual([]);
  });
});

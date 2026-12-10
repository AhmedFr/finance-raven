import { describe, expect, it } from "vitest";
import { deadline } from "../../home/testing";
import { groupDeadlines } from "./groupDeadlines";

describe("groupDeadlines", () => {
  it("puts overdue first then one group per month", () => {
    const groups = groupDeadlines([
      deadline({ id: "a", date: "2026-11-30", overdue: true }),
      deadline({ id: "b", date: "2026-12-31" }),
      deadline({ id: "c", date: "2026-12-31" }),
      deadline({ id: "d", date: "2027-01-31" }),
    ]);
    expect(groups.map((g) => g.label)).toEqual(["En retard", "décembre 2026", "janvier 2027"]);
    expect(groups[1].deadlines).toHaveLength(2);
  });

  it("returns nothing for no deadline", () => {
    expect(groupDeadlines([])).toEqual([]);
  });
});

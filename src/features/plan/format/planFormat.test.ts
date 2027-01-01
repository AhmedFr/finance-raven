import { describe, expect, it } from "vitest";
import { monthIndex } from "../../../domain/dates/dates";
import { goal } from "../testing/planFixtures";
import { goalStatus } from "./planFormat";

describe("goalStatus", () => {
  it("tells apart a goal reached in the year, before it, and not reached", () => {
    expect(goalStatus(goal({ reachedMonthIndex: monthIndex(2027, 3) }), 2027)).toBe("Atteint en mars 2027");
    expect(goalStatus(goal({ reachedMonthIndex: monthIndex(2026, 11) }), 2027)).toBe("Déjà atteint, depuis novembre 2026");
    expect(goalStatus(goal({ alreadyReached: true }), 2027)).toBe("Déjà atteint avant 2027");
    expect(goalStatus(goal(), 2027)).toBe("Pas cette année");
  });
});

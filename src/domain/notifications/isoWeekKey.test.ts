import { describe, expect, it } from "vitest";
import { isoWeekKey } from "./isoWeekKey";

describe("isoWeekKey", () => {
  it("returns the ISO week of a regular date", () => {
    expect(isoWeekKey("2026-12-14")).toBe("2026-W51");
    expect(isoWeekKey("2026-12-10")).toBe("2026-W50");
  });

  it("keeps Monday and Sunday in the same week", () => {
    expect(isoWeekKey("2026-12-07")).toBe("2026-W50");
    expect(isoWeekKey("2026-12-13")).toBe("2026-W50");
  });

  it("assigns early January days to the previous year", () => {
    expect(isoWeekKey("2021-01-01")).toBe("2020-W53");
    expect(isoWeekKey("2027-01-01")).toBe("2026-W53");
  });

  it("assigns late December days to the next year", () => {
    expect(isoWeekKey("2024-12-30")).toBe("2025-W01");
    expect(isoWeekKey("2025-12-29")).toBe("2026-W01");
  });

  it("starts week 1 on the Monday of the week holding January 4", () => {
    expect(isoWeekKey("2026-01-04")).toBe("2026-W01");
    expect(isoWeekKey("2026-01-05")).toBe("2026-W02");
  });
});

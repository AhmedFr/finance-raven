import { describe, expect, it } from "vitest";
import { addMonths, monthBounds, monthOf, previousMonths } from "./months";

describe("months", () => {
  it("monthOf", () => expect(monthOf("2026-12-09")).toBe("2026-12"));

  it("addMonths crosses years both ways", () => {
    expect(addMonths("2026-11", 3)).toBe("2027-02");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(addMonths("2026-05", 0)).toBe("2026-05");
    expect(addMonths("2026-12", 12)).toBe("2027-12");
  });

  it("previousMonths is oldest first and excludes the month", () => {
    expect(previousMonths("2026-02", 3)).toEqual(["2025-11", "2025-12", "2026-01"]);
  });

  it("monthBounds handles leap years", () => {
    expect(monthBounds("2028-02")).toEqual({ from: "2028-02-01", to: "2028-02-29" });
    expect(monthBounds("2026-12")).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });
});

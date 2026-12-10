import { describe, expect, it } from "vitest";
import { monthLabel, resolveMonth } from "./monthParam";

describe("resolveMonth", () => {
  it("keeps a valid month", () => {
    expect(resolveMonth("2026-11", "2026-12-15")).toBe("2026-11");
  });

  it("falls back to the current month", () => {
    expect(resolveMonth(null, "2026-12-15")).toBe("2026-12");
    expect(resolveMonth("2026-13", "2026-12-15")).toBe("2026-12");
    expect(resolveMonth("abc", "2026-12-15")).toBe("2026-12");
  });
});

describe("monthLabel", () => {
  it("writes the month in French", () => {
    expect(monthLabel("2026-12")).toBe("décembre 2026");
    expect(monthLabel("2027-01")).toBe("janvier 2027");
  });
});

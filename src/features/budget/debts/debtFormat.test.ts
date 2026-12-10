import { describe, expect, it } from "vitest";
import { formatMonthLabel } from "./debtFormat";

describe("formatMonthLabel", () => {
  it("writes the month in full French", () => {
    expect(formatMonthLabel("2026-12")).toBe("décembre 2026");
    expect(formatMonthLabel("2027-01")).toBe("janvier 2027");
  });
});

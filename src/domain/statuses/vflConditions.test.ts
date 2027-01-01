import { describe, expect, it } from "vitest";
import { vflConditions } from "./vflConditions";

const at = (year: number, creationDate: string, today = "2027-01-01") => vflConditions({ year, parts: 1.5, creationDate, today });

describe("vflConditions", () => {
  it("asks before 30 September of the previous year", () => {
    expect(at(2028, "2025-03-10")).toMatchObject({ deadline: "2027-09-30", passed: false, referenceYear: 2026, threshold: 44368.5 });
    expect(at(2027, "2025-03-10")).toMatchObject({ deadline: "2026-09-30", passed: true });
  });

  it("gives a new business until the end of the third month after creation", () => {
    expect(at(2027, "2027-02-10")).toMatchObject({ deadline: "2027-05-31", atCreation: true, passed: false });
  });

  it("keeps the later creation deadline when it crosses into the next year", () => {
    expect(at(2027, "2026-11-20")).toMatchObject({ deadline: "2027-02-28", atCreation: true, passed: false });
  });
});

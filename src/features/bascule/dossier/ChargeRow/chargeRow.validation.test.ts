import { describe, expect, it } from "vitest";
import { parseChargeAmount, parseChargeYear } from "./chargeRow.validation";

describe("parseChargeYear", () => {
  it("accepts four digits in range", () => {
    expect(parseChargeYear("2026")).toBe(2026);
  });
  it("rejects partial, out of range and non numeric values", () => {
    for (const raw of ["", "202", "20266", "1999", "2101", "abcd"]) expect(parseChargeYear(raw)).toBeNull();
  });
});

describe("parseChargeAmount", () => {
  it("accepts zero and decimals with a comma", () => {
    expect(parseChargeAmount("0")).toBe(0);
    expect(parseChargeAmount("750,5")).toBe(750.5);
  });
  it("rejects empty, negative and non numeric values", () => {
    for (const raw of ["", "-1", "abc"]) expect(parseChargeAmount(raw)).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { parseDecimal, roundCents, toInputText } from "./parseDecimal";

describe("parseDecimal", () => {
  it("accepts comma and dot decimals, signs and spaces", () => {
    expect(parseDecimal("12,5")).toBe(12.5);
    expect(parseDecimal("-3.25")).toBe(-3.25);
    expect(parseDecimal(" 1 000 ")).toBe(1000);
  });

  it("returns null for empty or invalid text", () => {
    expect(parseDecimal("")).toBeNull();
    expect(parseDecimal("abc")).toBeNull();
  });
});

describe("roundCents and toInputText", () => {
  it("rounds to the cent", () => {
    expect(roundCents(0.1 + 0.2)).toBe(0.3);
  });

  it("prints null as empty", () => {
    expect(toInputText(null)).toBe("");
    expect(toInputText(500)).toBe("500");
  });
});

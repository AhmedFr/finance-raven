import { describe, expect, it } from "vitest";
import { parseAmount } from "./parseAmount";

describe("parseAmount", () => {
  it("accepts dots and commas and rounds to the cent", () => {
    expect(parseAmount("12.5")).toBe(12.5);
    expect(parseAmount(" 7,333 ")).toBe(7.33);
    expect(parseAmount("0")).toBe(0);
  });
  it("rejects empty, negative and invalid text", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("-1")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("Infinity")).toBeNull();
  });
});

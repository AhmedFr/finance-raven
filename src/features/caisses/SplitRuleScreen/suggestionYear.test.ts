import { describe, expect, it } from "vitest";
import { suggestionYear } from "./suggestionYear";

describe("suggestionYear", () => {
  it("falls back to the current year outside the next three years", () => {
    for (const param of [null, "", "abc", "2026", "2031", "2028.5"]) expect(suggestionYear(param, 2027)).toBe(2027);
    expect(suggestionYear("2030", 2027)).toBe(2030);
  });
});

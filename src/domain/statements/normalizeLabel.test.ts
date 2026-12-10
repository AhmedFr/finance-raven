import { describe, expect, it } from "vitest";
import { normalizeLabel } from "./normalizeLabel";

describe("normalizeLabel", () => {
  it("strips diacritics, uppercases and collapses spaces", () => {
    expect(normalizeLabel("  Hébergement   web\t")).toBe("HEBERGEMENT WEB");
  });
  it("is stable on already normalized text", () => {
    expect(normalizeLabel("PRLV SEPA EDF")).toBe("PRLV SEPA EDF");
  });
});

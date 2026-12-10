import { describe, expect, it } from "vitest";
import { draftToValue } from "./valueDraft";

describe("draftToValue", () => {
  it("parses a French amount and a date", () => {
    expect(draftToValue({ amount: "8 000,5", date: "2026-12-01" })).toEqual({ ok: true, input: { date: "2026-12-01", amount: 8000.5 } });
  });

  it("refuses an empty or negative amount", () => {
    expect(draftToValue({ amount: "", date: "2026-12-01" }).ok).toBe(false);
    expect(draftToValue({ amount: "-5", date: "2026-12-01" }).ok).toBe(false);
  });

  it("refuses a missing date", () => {
    expect(draftToValue({ amount: "10", date: "" })).toEqual({ ok: false, error: "Indique une date valide." });
  });
});

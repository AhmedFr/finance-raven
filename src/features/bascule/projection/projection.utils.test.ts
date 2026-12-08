import { describe, expect, it } from "vitest";
import { draftToValues, initialDraft } from "./projection.utils";
import type { ProjectionDraft } from "./projection.types";

const base: ProjectionDraft = { sourceId: "a", from: "2027-01-01", to: "", amount: "1500", currency: "EUR", lag: 0 };

describe("projection form logic", () => {
  it("builds an open-ended segment", () => {
    expect(draftToValues(base)).toEqual({
      sourceId: "a", lag: 0, segment: { from: "2027-01-01", to: null, monthlyAmount: 1500, currency: "EUR" },
    });
  });
  it("accepts a decimal comma", () => {
    expect(draftToValues({ ...base, amount: "1 500,5" })).toMatchObject({ segment: { monthlyAmount: 1500.5 } });
  });
  it.each(["", "0", "-5", "abc"])("rejects amount %j", (amount) => {
    expect(draftToValues({ ...base, amount })).toHaveProperty("error");
  });
  it("rejects an end date that is not after the start", () => {
    expect(draftToValues({ ...base, to: "2027-01-01" })).not.toHaveProperty("error");
    expect(draftToValues({ ...base, to: "2026-12-31" })).toHaveProperty("error");
    expect(draftToValues({ ...base, to: "2027-01-02" })).not.toHaveProperty("error");
  });
  it("requires a source and a start date", () => {
    expect(draftToValues({ ...base, sourceId: "" })).toHaveProperty("error");
    expect(draftToValues({ ...base, from: "" })).toHaveProperty("error");
  });
  it("starts from the first source with its lag", () => {
    const sources = [{ id: "z", name: "Studio Nord", currency: "USD" as const, zone: "UE" as const }];
    expect(initialDraft(sources, "2027-02-01", { z: 1 })).toMatchObject({ sourceId: "z", currency: "USD", lag: 1, from: "2027-02-01" });
    expect(initialDraft([], "2027-02-01", {}).sourceId).toBe("");
  });
});

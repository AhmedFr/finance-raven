import { describe, expect, it } from "vitest";
import { draftToMovement } from "./movementDraft";

describe("draftToMovement", () => {
  it("accepts negative amounts and keeps the type as origin", () => {
    expect(draftToMovement({ amount: "-12,5", date: "2026-11-01", type: "manual" })).toEqual({ ok: true, input: { amount: -12.5, date: "2026-11-01", origin: "manual" } });
    expect(draftToMovement({ amount: "1000", date: "2026-11-01", type: "opening" })).toMatchObject({ ok: true, input: { origin: "opening" } });
  });

  it("rounds to the cent and refuses what rounds to zero or has a malformed date", () => {
    expect(draftToMovement({ amount: "10,004", date: "2026-11-01", type: "manual" })).toMatchObject({ ok: true, input: { amount: 10 } });
    expect(draftToMovement({ amount: "0,001", date: "2026-11-01", type: "manual" }).ok).toBe(false);
    expect(draftToMovement({ amount: "1e999", date: "2026-11-01", type: "manual" }).ok).toBe(false);
    expect(draftToMovement({ amount: "5", date: "11/2026", type: "manual" }).ok).toBe(false);
  });

  it("rejects empty, zero and invalid amounts and a missing date", () => {
    expect(draftToMovement({ amount: "", date: "2026-11-01", type: "manual" }).ok).toBe(false);
    expect(draftToMovement({ amount: "0", date: "2026-11-01", type: "manual" }).ok).toBe(false);
    expect(draftToMovement({ amount: "x", date: "2026-11-01", type: "manual" }).ok).toBe(false);
    expect(draftToMovement({ amount: "5", date: "", type: "manual" }).ok).toBe(false);
  });
});

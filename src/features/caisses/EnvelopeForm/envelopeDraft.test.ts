import { describe, expect, it } from "vitest";
import { draftFromEnvelope, draftToInput, emptyDraft } from "./envelopeDraft";

describe("envelopeDraft", () => {
  it("requires a name", () => {
    expect(draftToInput(emptyDraft())).toEqual({ ok: false, error: "Donne un nom à la caisse." });
  });

  it("builds an input with empty goal, date and account as null", () => {
    expect(draftToInput({ ...emptyDraft(), label: " Projets " })).toEqual({
      ok: true,
      input: { label: "Projets", kind: "epargne", goal: null, targetDate: null, accountId: null },
    });
  });

  it("parses the goal with a comma and rejects invalid ones", () => {
    expect(draftToInput({ ...emptyDraft(), label: "A", goal: "1500,5" })).toMatchObject({ ok: true, input: { goal: 1500.5 } });
    expect(draftToInput({ ...emptyDraft(), label: "A", goal: "-3" })).toMatchObject({ ok: false });
    expect(draftToInput({ ...emptyDraft(), label: "A", goal: "abc" })).toMatchObject({ ok: false });
  });

  it("refuses a blank name made of spaces, an invalid date and an infinite goal", () => {
    expect(draftToInput({ ...emptyDraft(), label: "   " })).toMatchObject({ ok: false });
    expect(draftToInput({ ...emptyDraft(), label: "A", targetDate: "2027/01/01" })).toMatchObject({ ok: false });
    expect(draftToInput({ ...emptyDraft(), label: "A", goal: "1e999" })).toMatchObject({ ok: false });
  });

  it("rounds the goal to the cent", () => {
    expect(draftToInput({ ...emptyDraft(), label: "A", goal: "10,004" })).toMatchObject({ ok: true, input: { goal: 10 } });
  });

  it("round trips an envelope", () => {
    const envelope = { id: "p", label: "Précaution", goal: 500, targetDate: "2027-01-01", accountId: "a1", priority: 2, kind: "epargne" as const };
    const result = draftToInput(draftFromEnvelope(envelope));
    expect(result).toEqual({ ok: true, input: { label: "Précaution", kind: "epargne", goal: 500, targetDate: "2027-01-01", accountId: "a1" } });
  });
});

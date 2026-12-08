import { describe, expect, it } from "vitest";
import type { Activity } from "../../../domain/model.types";
import { makeProfile } from "../../../domain/testing/fixtures";
import { activityCapText, hasMixedCaps, mixedActivityNote, sourceNamesOf } from "./activityDisplay";

const act = (nature: Activity["nature"]): Activity => ({
  id: nature, label: nature, nature, status: "declaree", sourceIds: ["s1", "gone"], invoiceMentions: [], insurance: null, notes: "",
});

describe("activityDisplay", () => {
  const profile = makeProfile();
  it("states the cap kind and year", () => {
    expect(activityCapText("bnc", 2027, profile)).toContain("2027");
    expect(activityCapText("bnc", 2027, profile)).toContain("services");
    expect(activityCapText("bic_vente", 2027, profile)).toContain("vente");
  });
  it("detects mixed caps only when both kinds appear", () => {
    expect(hasMixedCaps([act("bnc"), act("bic_location")])).toBe(false);
    expect(hasMixedCaps([act("bnc"), act("bic_vente")])).toBe(true);
    expect(hasMixedCaps([])).toBe(false);
  });
  it("explains the mixed rule with both caps", () => {
    expect(mixedActivityNote(2027, profile)).toMatch(/plafond vente.*plafond services/);
  });
  it("maps source ids to names and skips unknown ones", () => {
    expect(sourceNamesOf(act("bnc"), [{ id: "s1", name: "Acme Inc." }])).toEqual(["Acme Inc."]);
  });
});

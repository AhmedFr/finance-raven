import { describe, expect, it } from "vitest";
import type { Activity } from "../model.types";
import { makeProfile } from "../testing/fixtures";
import { INVOICE_MENTION_SUGGESTIONS } from "./activities.constants";
import { capKindOfNature, natureOfActivityType, natureOfSource, procedureHint, undeclaredActivities } from "./activities";

const activity = (over: Partial<Activity> = {}): Activity => ({
  id: "a1", label: "Atelier", nature: "bnc", status: "declaree", sourceIds: [], invoiceMentions: [], insurance: null, notes: "", ...over,
});

describe("activities", () => {
  it("maps activity types to natures and cap kinds", () => {
    expect(natureOfActivityType("bnc_cipav")).toBe("bnc");
    expect(natureOfActivityType("bic_vente")).toBe("bic_vente");
    expect(capKindOfNature("bic_vente")).toBe("vente");
    expect(["bnc", "bic_services", "bic_location"].map((n) => capKindOfNature(n as never))).toEqual(["services", "services", "services"]);
  });

  it("lists undeclared activities that have sources", () => {
    const list = [
      activity({ id: "1", status: "a_declarer", sourceIds: ["s1"] }),
      activity({ id: "2", status: "idee", sourceIds: [] }),
      activity({ id: "3", status: "declaree", sourceIds: ["s1"] }),
    ];
    expect(undeclaredActivities(list).map((a) => a.id)).toEqual(["1"]);
  });

  it("gives a procedure hint unless declared", () => {
    expect(procedureHint(activity())).toBeNull();
    expect(procedureHint(activity({ status: "a_declarer" }))).toContain("formalites.entreprises.gouv.fr");
    expect(procedureHint(activity({ status: "idee" }))).toContain("formalites.entreprises.gouv.fr");
  });

  it("uses the first linking activity, else the profile activity", () => {
    const profile = makeProfile({ activity: "bnc_ssi" });
    const list = [activity({ nature: "bic_vente", sourceIds: ["s1"] }), activity({ id: "a2", nature: "bic_location", sourceIds: ["s1"] })];
    expect(natureOfSource("s1", list, profile)).toBe("bic_vente");
    expect(natureOfSource("s2", list, profile)).toBe("bnc");
  });

  it("provides official source URLs for invoice mentions", () => {
    expect(INVOICE_MENTION_SUGGESTIONS).toHaveLength(3);
    for (const s of INVOICE_MENTION_SUGGESTIONS) expect(s.sourceUrl).toMatch(/^https:\/\/(www\.legifrance|www\.impots|entreprendre\.service-public|www\.service-public)/);
  });

  it("ignores idea activities when choosing the nature of a source", () => {
    const list = [
      activity({ id: "1", status: "idee", nature: "bic_vente", sourceIds: ["s1"] }),
      activity({ id: "2", status: "declaree", nature: "bic_services", sourceIds: ["s1"] }),
    ];
    expect(natureOfSource("s1", list, makeProfile())).toBe("bic_services");
    expect(natureOfSource("s1", [list[0]], makeProfile({ activity: "bnc_ssi" }))).toBe("bnc");
  });
});

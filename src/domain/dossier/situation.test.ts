import { describe, expect, it } from "vitest";
import { makeActivity, makeEntry, makeProfile } from "../testing/fixtures";
import { buildSituation, receivedFrCaOfYear, tvaRegimeLabel } from "./situation";

const profile = makeProfile({ activity: "bnc_ssi", creationDate: "2024-01-01" });

describe("receivedFrCaOfYear", () => {
  it("counts only received French entries of the year", () => {
    const entries = [
      makeEntry({ date: "2026-02-01", amount: 1000, zone: "FR", status: "recu" }),
      makeEntry({ date: "2026-03-01", amount: 500, zone: "FR", status: "prevu" }),
      makeEntry({ date: "2026-04-01", amount: 700, zone: "UE", status: "recu" }),
      makeEntry({ date: "2025-04-01", amount: 900, zone: "FR", status: "recu" }),
    ];
    expect(receivedFrCaOfYear(entries, profile, 2026)).toBe(1000);
  });
});

describe("tvaRegimeLabel", () => {
  it("says franchise under the base threshold", () => {
    expect(tvaRegimeLabel(2026, 37500, profile)).toMatch(/^Franchise en base de TVA/);
  });

  it("explains the first of January rule above the base threshold", () => {
    const label = tvaRegimeLabel(2026, 38000, profile);
    expect(label).toContain("dépassé en 2026");
    expect(label).toContain("TVA due à partir du 1er janvier 2027");
    expect(label).toContain("sauf dépassement du seuil majoré");
  });

  it("says VAT is due immediately above the increased threshold", () => {
    expect(tvaRegimeLabel(2026, 42000, profile)).toContain("TVA due dès le dépassement");
  });
});

describe("buildSituation", () => {
  it("shows the real status of each activity", () => {
    const activities = [
      makeActivity({ label: "Conseil", status: "a_declarer" }),
      makeActivity({ label: "Atelier", status: "idee" }),
      makeActivity({ label: "Mission", status: "declaree" }),
    ];
    const values = buildSituation(profile, activities, 2026, []).filter((l) => l.label === "Activité suivie").map((l) => l.value);
    expect(values[0]).toContain(": À déclarer");
    expect(values[1]).toContain(": Idée");
    expect(values[2]).toContain(": Déclarée");
  });

  it("ignores planned and foreign revenue for the VAT regime", () => {
    const entries = [makeEntry({ date: "2026-02-01", amount: 90000, zone: "HORS_UE", status: "recu" }), makeEntry({ date: "2026-02-01", amount: 90000, zone: "FR", status: "prevu" })];
    const line = buildSituation(profile, [], 2026, entries).find((l) => l.label === "Régime de TVA");
    expect(line?.value).toMatch(/^Franchise/);
  });
});

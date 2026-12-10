import { describe, expect, it } from "vitest";
import { makeProfile } from "../../../domain/testing/fixtures";
import { buildDossierZip, zipFilename } from "./buildZip";

describe("buildDossierZip", () => {
  it("bundles every CSV in one archive", () => {
    const zip = buildDossierZip({
      today: "2026-12-08", profile: makeProfile(), activities: [], entries: [], caRows: [], charges: [], expenses: { purchases: [], subscriptions: [] }, categories: [], years: [2026], questions: [], goals: "", simulation: null,
    });
    const view = new DataView(zip.buffer);
    expect(view.getUint16(zip.length - 22 + 10, true)).toBe(7);
  });

  it("names the archive after the day", () => {
    expect(zipFilename("2026-12-08")).toBe("dossier-comptable-2026-12-08.zip");
  });
});

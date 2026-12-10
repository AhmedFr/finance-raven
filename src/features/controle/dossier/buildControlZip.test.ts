import { describe, expect, it } from "vitest";
import { createLedger } from "../../../domain/ledger/ledger";
import { makeEntry, makeProfile } from "../../../domain/testing/fixtures";
import { buildDossierCsvs } from "../../../domain/dossier/buildDossierCsvs";
import type { DossierCsvInput } from "../../../domain/dossier/dossier.types";
import { emptyJournal } from "../../../domain/journal";
import { buildControlZip, controlZipFilename } from "./buildControlZip";

const profile = makeProfile();
const entries = [makeEntry({ id: "a", date: "2026-10-05", label: "Mission", amount: 1000, zone: "FR" })];
const dossier: DossierCsvInput = {
  today: "2026-12-15", profile, activities: [], entries, caRows: [], charges: [], expenses: { purchases: [], subscriptions: [] },
  categories: [], years: [2026], questions: [], goals: "", simulation: null,
};
const control = {
  today: "2026-12-15", ledger: createLedger(profile, entries), entries, sources: [], accounts: [], transactions: [], declarations: [], journal: emptyJournal(),
};

function entryNames(zip: Uint8Array): string[] {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const end = zip.length - 22;
  const count = view.getUint16(end + 10, true);
  let pos = view.getUint32(end + 16, true);
  const names: string[] = [];
  for (let i = 0; i < count; i++) {
    const nameLength = view.getUint16(pos + 28, true);
    const extra = view.getUint16(pos + 30, true);
    const comment = view.getUint16(pos + 32, true);
    names.push(new TextDecoder().decode(zip.slice(pos + 46, pos + 46 + nameLength)));
    pos += 46 + nameLength + extra + comment;
  }
  return names;
}

describe("buildControlZip", () => {
  it("bundles the Bascule dossier CSVs and the four control CSVs", () => {
    const names = entryNames(buildControlZip(dossier, control));
    expect(names).toEqual([
      ...buildDossierCsvs(dossier).map((c) => c.filename),
      "controle/livre-des-recettes.csv",
      "controle/rapprochements.csv",
      "controle/declarations.csv",
      "controle/journal.csv",
    ]);
  });

  it("names the archive after the day", () => {
    expect(controlZipFilename("2026-12-15")).toBe("dossier-controle-2026-12-15.zip");
  });
});

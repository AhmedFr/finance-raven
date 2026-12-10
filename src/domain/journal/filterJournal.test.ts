import { describe, expect, it } from "vitest";
import { filterJournal } from "./filterJournal";
import { journalCsv } from "./journalCsv";
import { JOURNAL_KIND_LABELS } from "./journal.constants";
import { makeJournalEvent } from "./journal.fixtures";

const a = makeJournalEvent({ id: "a", at: "2026-12-01T09:00:00.000Z", kind: "entry_created", summary: "Encaissement créé : Café" });
const b = makeJournalEvent({ id: "b", at: "2026-12-05T09:00:00.000Z", kind: "declaration_saved", summary: "Déclaration enregistrée", changes: [{ field: "Preuve", before: "Aucune", after: "Accusé de réception" }] });
const c = makeJournalEvent({ id: "c", at: "2026-12-09T23:59:00.000Z", kind: "entry_deleted", summary: "Encaissement supprimé" });
const d = makeJournalEvent({ id: "d", at: "2026-12-09T23:59:00.000Z", kind: "entry_deleted", summary: "Autre suppression" });
const all = [a, b, c, d];

describe("filterJournal", () => {
  it("returns everything newest first, later insertion first on ties", () => {
    expect(filterJournal(all, {}).map((e) => e.id)).toEqual(["d", "c", "b", "a"]);
  });

  it("filters by kinds", () => {
    expect(filterJournal(all, { kinds: ["entry_created", "declaration_saved"] }).map((e) => e.id)).toEqual(["b", "a"]);
    expect(filterJournal(all, { kinds: [] })).toHaveLength(4);
  });

  it("filters by inclusive dates", () => {
    expect(filterJournal(all, { from: "2026-12-05" }).map((e) => e.id)).toEqual(["d", "c", "b"]);
    expect(filterJournal(all, { to: "2026-12-05" }).map((e) => e.id)).toEqual(["b", "a"]);
    expect(filterJournal(all, { from: "2026-12-05", to: "2026-12-05" }).map((e) => e.id)).toEqual(["b"]);
    expect(filterJournal(all, { to: "2026-12-09" })).toHaveLength(4);
  });

  it("uses the given day function for date bounds", () => {
    const shifted = (at: string) => new Date(new Date(at).getTime() + 3600_000).toISOString().slice(0, 10);
    expect(filterJournal(all, { from: "2026-12-10" }, shifted).map((e) => e.id)).toEqual(["d", "c"]);
    expect(filterJournal(all, { from: "2026-12-10" }).map((e) => e.id)).toEqual([]);
  });

  it("searches summary and changes ignoring case and accents", () => {
    expect(filterJournal(all, { query: "CAFE" }).map((e) => e.id)).toEqual(["a"]);
    expect(filterJournal(all, { query: "accuse de reception" }).map((e) => e.id)).toEqual(["b"]);
    expect(filterJournal(all, { query: "  declaration " }).map((e) => e.id)).toEqual(["b"]);
    expect(filterJournal(all, { query: "introuvable" })).toEqual([]);
  });

  it("combines filters and does not mutate", () => {
    const copy = [...all];
    expect(filterJournal(all, { kinds: ["entry_deleted"], query: "autre" }).map((e) => e.id)).toEqual(["d"]);
    expect(all).toEqual(copy);
  });
});

describe("journalCsv", () => {
  it("writes one row per change and one row without change", () => {
    const lines = journalCsv([a, b]).replace(/^﻿/, "").trim().split("\r\n");
    expect(lines[0]).toBe("Date;Type;Résumé;Champ;Avant;Après");
    expect(lines[1]).toBe(`2026-12-01 09:00;${JOURNAL_KIND_LABELS.entry_created};Encaissement créé : Café;;;`);
    expect(lines[2]).toBe(`2026-12-05 09:00;${JOURNAL_KIND_LABELS.declaration_saved};Déclaration enregistrée;Preuve;Aucune;Accusé de réception`);
    expect(lines).toHaveLength(3);
  });

  it("has only headers for no event", () => {
    expect(journalCsv([]).replace(/^﻿/, "").trim()).toBe("Date;Type;Résumé;Champ;Avant;Après");
  });
});

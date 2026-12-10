import { describe, expect, it } from "vitest";
import { makeEntry } from "../testing/fixtures";
import { entryCreatedEvent, entryDeletedEvent, entryEditedEvent } from "./entryEvents";
import { CTX } from "./journal.fixtures";

const names = { s1: "Acme", s2: "Globex" };
const base = makeEntry({ id: "e1", sourceId: "s1", label: "Mission", amount: 1000, date: "2026-10-05" });

describe("entry events", () => {
  it("builds the created event", () => {
    const event = entryCreatedEvent(CTX, base, "Acme");
    expect(event).toMatchObject({ id: "ev1", at: CTX.at, kind: "entry_created", subjectId: "e1", changes: [] });
    expect(event.summary).toContain("Encaissement créé");
    expect(event.summary).toContain("Acme");
    expect(event.summary).toContain("Mission");
    expect(event.summary).toContain("5 oct. 2026");
  });

  it("marks a planned entry and an empty label", () => {
    const event = entryCreatedEvent(CTX, { ...base, status: "prevu", label: "" }, "Acme");
    expect(event.summary).toContain("Encaissement prévu créé");
    expect(event.summary).toContain("sans libellé");
  });

  it("builds the deleted event", () => {
    const event = entryDeletedEvent(CTX, base, "Acme");
    expect(event.kind).toBe("entry_deleted");
    expect(event.subjectId).toBe("e1");
    expect(event.summary).toContain("Encaissement supprimé");
  });

  it("returns null when nothing changed", () => {
    expect(entryEditedEvent(CTX, base, { ...base }, names)).toBeNull();
  });

  it("lists one change per field with formatted before and after values", () => {
    const after = { ...base, amount: 1200, date: "2026-10-06", sourceId: "s2", label: "", status: "prevu" as const, zone: "FR" as const, eurReceived: 1100 };
    const event = entryEditedEvent(CTX, base, after, names)!;
    const byField = Object.fromEntries(event.changes.map((c) => [c.field, c]));
    expect(Object.keys(byField)).toEqual(["Date", "Client", "Libellé", "Montant", "Montant en EUR", "Statut", "Zone"]);
    expect(byField["Date"]).toEqual({ field: "Date", before: "5 oct. 2026", after: "6 oct. 2026" });
    expect(byField["Client"]).toMatchObject({ before: "Acme", after: "Globex" });
    expect(byField["Libellé"]).toMatchObject({ before: "Mission", after: "Aucun" });
    expect(byField["Montant"].before).toMatch(/1[\s  ]000/);
    expect(byField["Montant"].after).toMatch(/1[\s  ]200/);
    expect(byField["Montant en EUR"]).toMatchObject({ before: "Estimé" });
    expect(byField["Statut"]).toMatchObject({ before: "Reçu", after: "Prévu" });
    expect(byField["Zone"]).toMatchObject({ before: "Hors UE", after: "France" });
    expect(event.kind).toBe("entry_edited");
    expect(event.subjectId).toBe("e1");
  });

  it("tracks the currency", () => {
    const event = entryEditedEvent(CTX, base, { ...base, currency: "USD" }, names)!;
    expect(event.changes.map((c) => c.field)).toEqual(["Montant", "Devise"]);
    expect(event.changes[0].after).toContain("$");
  });
});

import { beforeEach, describe, expect, it } from "vitest";
import { JOURNAL_LIMIT } from "../domain/journal";
import type { JournalEvent } from "../domain/journal/journal.types";
import { buildDemoData } from "./demo";
import { useAppStore } from "./appStore";
import { initialState } from "./defaults";

const store = () => useAppStore.getState();
const kinds = () => store().control.journal.events.map((e) => e.kind);
const entryInput = { date: "2026-10-05", sourceId: "s1", label: "Mission", amount: 1000, currency: "EUR" as const, eurReceived: 1000, status: "recu" as const, zone: "FR" as const };
const declarationInput = { periodKey: "m1-2", declaredCa: 1000, declaredContributions: null, filedOn: "2026-11-05", proof: null };

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-12-10"), sources: [{ id: "s1", name: "Acme", currency: "EUR", zone: "FR" }] });
});

describe("entry journal", () => {
  it("records creation, edit and deletion in the same change", () => {
    const entry = store().addEntry(entryInput);
    expect(kinds()).toEqual(["entry_created"]);
    expect(store().control.journal.events[0].subjectId).toBe(entry.id);
    store().updateEntry(entry.id, { amount: 1200, eurReceived: 1200 });
    expect(kinds()).toEqual(["entry_created", "entry_edited"]);
    const edited = store().control.journal.events[1];
    expect(edited.changes.length).toBeGreaterThan(0);
    store().removeEntry(entry.id);
    expect(kinds()).toEqual(["entry_created", "entry_edited", "entry_deleted"]);
  });

  it("stamps each event with an id and an ISO instant", () => {
    store().addEntry(entryInput);
    const [event] = store().control.journal.events;
    expect(event.id).toBeTruthy();
    expect(new Date(event.at).toISOString()).toBe(event.at);
  });

  it("records nothing when an edit changes no tracked field or the entry is unknown", () => {
    const entry = store().addEntry(entryInput);
    store().updateEntry(entry.id, { amount: entry.amount });
    store().updateEntry("ghost", { amount: 5 });
    store().removeEntry("ghost");
    expect(kinds()).toEqual(["entry_created"]);
  });
});

describe("allocation journal", () => {
  const envelope = () => store().caisses.envelopes[0];
  beforeEach(() => store().setupCaisses("2026-12-10"));

  it("records one event for a batch of allocations and one per removal", () => {
    const base = { date: "2026-12-01", origin: "manual" as const, transactionId: null, entryId: null, taxPaymentRef: null, envelopeId: envelope().id };
    const added = store().addAllocations([{ ...base, amount: 50 }, { ...base, amount: 70 }]);
    expect(kinds()).toEqual(["allocation_added"]);
    store().removeAllocation(added[0].id);
    expect(kinds()).toEqual(["allocation_added", "allocation_removed"]);
  });

  it("records nothing for an empty batch or an unknown allocation", () => {
    store().addAllocations([]);
    store().removeAllocation("ghost");
    expect(kinds()).toEqual([]);
  });
});

describe("rule journal", () => {
  const ruleInput = { match: "NETFLIX", categoryId: "courses", accountId: null, sign: null };

  it("records rule creation, edit and deletion", () => {
    const rule = store().addRule(ruleInput);
    store().updateRule(rule.id, { match: "SPOTIFY" });
    store().removeRule(rule.id);
    expect(kinds()).toEqual(["category_rule_created", "category_rule_edited", "category_rule_deleted"]);
  });

  it("records nothing for an unknown rule or an identical edit", () => {
    const rule = store().addRule(ruleInput);
    store().updateRule("ghost", { match: "X" });
    store().removeRule("ghost");
    store().updateRule(rule.id, { match: "NETFLIX" });
    expect(kinds()).toEqual(["category_rule_created"]);
  });
});

describe("declarations", () => {
  it("saves a declaration and records it", () => {
    const saved = store().saveDeclaration(declarationInput);
    expect(store().control.declarations).toEqual([saved]);
    expect(kinds()).toEqual(["declaration_saved"]);
  });

  it("upserts by period key and keeps the replaced id", () => {
    const first = store().saveDeclaration(declarationInput);
    const second = store().saveDeclaration({ ...declarationInput, declaredCa: 1500 });
    expect(second.id).toBe(first.id);
    expect(store().control.declarations).toHaveLength(1);
    expect(store().control.declarations[0].declaredCa).toBe(1500);
    expect(kinds()).toEqual(["declaration_saved", "declaration_saved"]);
  });

  it("records nothing when an identical declaration is saved again", () => {
    store().saveDeclaration(declarationInput);
    store().saveDeclaration(declarationInput);
    expect(kinds()).toEqual(["declaration_saved"]);
  });

  it("removes a declaration and records it, ignoring unknown ids", () => {
    const saved = store().saveDeclaration(declarationInput);
    store().removeDeclaration("ghost");
    expect(store().control.declarations).toHaveLength(1);
    store().removeDeclaration(saved.id);
    expect(store().control.declarations).toEqual([]);
    expect(kinds()).toEqual(["declaration_saved", "declaration_deleted"]);
  });
});

describe("recordJournal", () => {
  const event = (id: string): JournalEvent => ({ id, at: "2026-12-10T10:00:00.000Z", kind: "reconciliation_confirmed", summary: id, subjectId: null, changes: [] });

  it("appends events and ignores an empty list", () => {
    store().recordJournal([]);
    expect(store().control.journal.events).toEqual([]);
    store().recordJournal([event("a"), event("b")]);
    expect(store().control.journal.events.map((e) => e.id)).toEqual(["a", "b"]);
  });

  it("bounds the journal and counts the dropped events", () => {
    store().recordJournal(Array.from({ length: JOURNAL_LIMIT + 3 }, (_, i) => event(`e${i}`)));
    const { events, dropped } = store().control.journal;
    expect(events).toHaveLength(JOURNAL_LIMIT);
    expect(dropped).toBe(3);
    expect(events[0].id).toBe("e3");
  });
});

describe("what never records", () => {
  it("loadDemo and resetAll leave the journal empty", () => {
    store().addEntry(entryInput);
    store().loadDemo("2026-12-10");
    expect(store().control.journal.events).toEqual([]);
    store().addEntry({ ...entryInput, sourceId: store().sources[0].id });
    store().resetAll();
    expect(store().control.journal.events).toEqual([]);
  });

  it("importData keeps the imported journal and appends a backup event", () => {
    const data = buildDemoData("2026-12-10");
    const past: JournalEvent = { id: "old", at: "2026-11-01T10:00:00.000Z", kind: "entry_created", summary: "x", subjectId: null, changes: [] };
    store().importData({ ...data, control: { ...data.control, journal: { events: [past], dropped: 2 } } });
    const { events, dropped } = store().control.journal;
    expect(events.map((e) => e.kind)).toEqual(["entry_created", "backup_imported"]);
    expect(dropped).toBe(2);
    expect(store().control.declarations).toEqual(data.control.declarations);
  });
});

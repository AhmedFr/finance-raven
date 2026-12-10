import { describe, expect, it } from "vitest";
import { appendJournal } from "./appendJournal";
import { emptyJournal } from "./emptyJournal";
import { JOURNAL_LIMIT } from "./journal.constants";
import { makeJournalEvent } from "./journal.fixtures";

const events = (n: number, from = 0) => Array.from({ length: n }, (_, i) => makeJournalEvent({ id: `e${from + i}` }));

describe("appendJournal", () => {
  it("starts empty", () => {
    expect(emptyJournal()).toEqual({ events: [], dropped: 0 });
  });

  it("appends without mutating", () => {
    const log = emptyJournal();
    const next = appendJournal(log, events(2));
    expect(log.events).toHaveLength(0);
    expect(next.events.map((e) => e.id)).toEqual(["e0", "e1"]);
    expect(next.dropped).toBe(0);
  });

  it("keeps the newest events in chronological order and counts the dropped ones", () => {
    const log = appendJournal(emptyJournal(), events(3));
    const next = appendJournal(log, events(2, 3), 4);
    expect(next.events.map((e) => e.id)).toEqual(["e1", "e2", "e3", "e4"]);
    expect(next.dropped).toBe(1);
    expect(appendJournal(next, events(1, 5), 4).dropped).toBe(2);
  });

  it("uses a limit of 500 by default", () => {
    expect(JOURNAL_LIMIT).toBe(500);
    const next = appendJournal(emptyJournal(), events(JOURNAL_LIMIT + 7));
    expect(next.events).toHaveLength(JOURNAL_LIMIT);
    expect(next.dropped).toBe(7);
    expect(next.events[0].id).toBe("e7");
  });
});

import { describe, expect, it } from "vitest";
import { createLedger } from "../ledger/ledger";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { availableYears } from "../summary/summary";
import { deadlinesOfState } from "./deadlinesOfState";
import type { DeadlinesOfStateInput } from "./deadlinesOfState";

const today = "2027-08-15";
const profile = makeProfile({ creationDate: "2026-01-15" });
const entries = [makeEntry({ id: "r1", date: "2026-11-20", amount: 40000, zone: "FR", status: "recu" })];

const input = (over: Partial<DeadlinesOfStateInput> = {}): DeadlinesOfStateInput => ({
  ledger: createLedger(profile, entries),
  sources: [{ id: "s1", name: "Acme", currency: "EUR", zone: "FR" }],
  entries,
  paid: { urssaf: {}, ir: {}, cfe: {} },
  bascule: { activities: [], projections: [], scenarios: [], questions: [], charges: [], accountantMeetingDate: null, goals: "" },
  subscriptions: [],
  years: availableYears(profile, entries, today),
  today,
  horizonDays: 365,
  ...over,
});

describe("deadlinesOfState", () => {
  it("lists the income tax balance of an unpaid year", () => {
    const ir = deadlinesOfState(input()).filter((d) => d.kind === "ir");
    expect(ir.length).toBeGreaterThan(0);
  });

  it("drops the income tax deadline once paid", () => {
    const paid = { urssaf: {}, ir: { "2026": true }, cfe: {} };
    expect(deadlinesOfState(input({ paid })).filter((d) => d.kind === "ir")).toEqual([]);
  });

  it("narrows to the horizon", () => {
    const wide = deadlinesOfState(input({ horizonDays: 365 }));
    const narrow = deadlinesOfState(input({ horizonDays: 1 }));
    expect(narrow.length).toBeLessThanOrEqual(wide.length);
  });
});

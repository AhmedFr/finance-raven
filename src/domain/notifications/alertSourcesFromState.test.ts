import { describe, expect, it } from "vitest";
import { upcomingDeadlines } from "../dashboard/upcomingDeadlines";
import { upcomingChanges } from "../expenses";
import { defaultCaisses } from "../caisses/defaults";
import { makeEntry } from "../testing/fixtures";
import { alertSourcesFromState } from "./alertSourcesFromState";
import { FIXTURE_TODAY, makeState, makeStatement, prefsAll, wiseAccount } from "./notifications.fixtures";

const run = (over: Partial<Parameters<typeof alertSourcesFromState>[0]> = {}) =>
  alertSourcesFromState({
    state: makeState(), accounts: [wiseAccount], statements: [], today: FIXTURE_TODAY, prefs: prefsAll(), ...over,
  });

describe("alertSourcesFromState deadlines", () => {
  it("keeps deadlines inside the lead window only", () => {
    expect(run({ prefs: prefsAll({ leadDays: 7 }) }).deadlines).toEqual([]);
    const wide = run({ prefs: prefsAll({ leadDays: 20 }) }).deadlines;
    expect(wide.map((d) => d.kind)).toEqual(["urssaf"]);
    expect(wide[0].date >= FIXTURE_TODAY || wide[0].overdue).toBe(true);
  });

  it("never returns subscription deadlines", () => {
    const state = makeState({
      expenses: {
        purchases: [],
        subscriptions: [{
          id: "sub1", label: "Outil", scope: "pro", categoryId: "logiciel", endDate: "2026-12-20",
          prices: [{ id: "pr1", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
        }],
      },
    });
    const upstream = upcomingDeadlines({
      today: FIXTURE_TODAY, horizonDays: 30, urssafPeriods: [], paid: state.paid, irYears: [],
      versementLiberatoire: false, keyDates: [], subscriptionChanges: upcomingChanges(state.expenses.subscriptions, FIXTURE_TODAY),
    });
    expect(upstream.some((d) => d.kind === "subscription")).toBe(true);
    const kinds = run({ state, prefs: prefsAll({ leadDays: 30 }) }).deadlines.map((d) => d.kind);
    expect(kinds).not.toContain("subscription");
  });

  it("skips a paid URSSAF period", () => {
    const state = makeState();
    const open = run({ state, prefs: prefsAll({ leadDays: 20 }) }).deadlines[0];
    const paidKey = open.id.replace("urssaf-", "");
    const paid = run({ state: makeState({ paid: { urssaf: { [paidKey]: true }, ir: {}, cfe: {} } }), prefs: prefsAll({ leadDays: 20 }) });
    expect(paid.deadlines.find((d) => d.id === open.id)).toBeUndefined();
  });
});

describe("alertSourcesFromState statements", () => {
  it("reports the missing statement from the statement day", () => {
    const sources = run({ today: "2026-12-05" });
    expect(sources.missingStatements).toEqual([{ accountId: "acc1", bank: "Wise", label: "Wise Pro", month: "2026-11" }]);
  });

  it("stays silent before the statement day", () => {
    expect(run({ today: "2026-12-04" }).missingStatements).toEqual([]);
  });

  it("stays silent when the statement was imported", () => {
    expect(run({ statements: [makeStatement()] }).missingStatements).toEqual([]);
  });
});

describe("alertSourcesFromState overdue entries", () => {
  it("lists prevu entries past the grace days only", () => {
    const overdue = run().overdueEntries;
    expect(overdue).toEqual([{ entryId: "p1", label: "Mission décembre", client: "Acme", date: "2026-12-01", amountEur: 1500 }]);
  });

  it("respects the grace boundary", () => {
    expect(run({ today: "2026-12-08" }).overdueEntries).toEqual([]);
    expect(run({ today: "2026-12-09" }).overdueEntries.map((e) => e.entryId)).toEqual(["p1"]);
  });

  it("ignores received entries", () => {
    expect(run().overdueEntries.map((e) => e.entryId)).not.toContain("r1");
  });
});

describe("alertSourcesFromState reserve", () => {
  const setUp = (balance: number) => {
    const caisses = defaultCaisses();
    caisses.setupAt = "2026-11-01";
    caisses.envelopes = [{ id: "res", label: "Réserve fiscale", goal: null, targetDate: null, accountId: null, priority: 0, kind: "reserve_fiscale" }];
    caisses.allocations = balance > 0
      ? [{ id: "al", envelopeId: "res", date: "2026-11-21", amount: balance, origin: "manual", transactionId: null, entryId: null, taxPaymentRef: null }]
      : [];
    return makeState({ caisses });
  };

  it("is null while caisses are not set up", () => {
    expect(run().reserve).toBeNull();
  });

  it("is low when the balance does not cover what is due", () => {
    const reserve = run({ state: setUp(1) }).reserve;
    expect(reserve?.level).toBe("low");
    expect(reserve?.envelopeId).toBe("res");
  });

  it("is ok when the balance covers what is due", () => {
    expect(run({ state: setUp(100000) }).reserve?.level).toBe("ok");
  });
});

describe("alertSourcesFromState checks", () => {
  it("returns only cap and tva checks", () => {
    const big = makeState({
      entries: [makeEntry({ id: "big", date: "2026-11-20", amount: 90000, zone: "FR", status: "recu" })],
    });
    const ids = run({ state: big }).checks.map((c) => c.id);
    expect(ids).toContain("cap");
    expect(ids.every((id) => id === "cap" || id === "tva")).toBe(true);
  });

  it("is empty for a small activity", () => {
    expect(run().checks).toEqual([]);
  });
});

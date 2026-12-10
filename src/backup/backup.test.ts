import { describe, expect, it } from "vitest";
import { EMPTY_STATEMENTS_DATA } from "../data/statements/emptyStatementsData";
import { account, balance, statement, transaction } from "../data/statements/testing/statementsFixtures";
import { makeActivity, makeEntry, makeProfile, makeSegment } from "../domain/testing/fixtures";
import { defaultBascule, defaultExpenses } from "../store/defaults";
import type { AppData } from "../store/appStore.types";
import { BACKUP_ERRORS, parseBackup, serializeBackup } from "./backup";

const data: AppData = {
  profile: makeProfile({ otherIncomeByYear: { "2026": 1200 } }),
  sources: [{ id: "s1", name: "Client", currency: "USD", zone: "HORS_UE" }],
  entries: [makeEntry({ sourceId: "s1", currency: "USD", eurReceived: 870 })],
  paid: { urssaf: { "m24320-24323": true }, ir: { "2026": false }, cfe: {} },
  bascule: defaultBascule(),
  expenses: defaultExpenses(),
};

const expenses: AppData["expenses"] = {
  purchases: [{ id: "p1", date: "2026-10-05", label: "Clavier", amount: 90, currency: "USD", scope: "pro", categoryId: "materiel", notes: "" }],
  subscriptions: [{
    id: "s1", label: "Cloud", scope: "perso", categoryId: "autre", endDate: "2027-01-31",
    prices: [{ id: "pr1", from: "2026-01-01", amount: 10, currency: "EUR", period: "annuel", planLabel: null }],
  }],
};

describe("backup", () => {
  it("round-trips through JSON", () => {
    const text = serializeBackup(data, EMPTY_STATEMENTS_DATA, new Date("2026-10-09T10:00:00Z"));
    const parsed = parseBackup(text);
    expect(parsed).toEqual({ ok: true, data, statements: EMPTY_STATEMENTS_DATA, exportedAt: "2026-10-09T10:00:00.000Z" });
  });
  it("rejects non-JSON and truncated files", () => {
    const text = serializeBackup(data, EMPTY_STATEMENTS_DATA, new Date());
    expect(parseBackup(text.slice(0, 60))).toEqual({ ok: false, error: BACKUP_ERRORS.notJson });
    expect(parseBackup("hello")).toEqual({ ok: false, error: BACKUP_ERRORS.notJson });
  });
  it("rejects JSON from another app", () => {
    expect(parseBackup(JSON.stringify({ foo: 1 }))).toEqual({ ok: false, error: BACKUP_ERRORS.invalid });
  });
  it("rejects entries pointing to unknown sources", () => {
    const broken = { ...data, entries: [makeEntry({ sourceId: "ghost" })] };
    expect(parseBackup(serializeBackup(broken, EMPTY_STATEMENTS_DATA, new Date()))).toEqual({ ok: false, error: BACKUP_ERRORS.orphan });
  });
  it("writes version 4 including bascule and expenses", () => {
    const json = JSON.parse(serializeBackup({ ...data, expenses }, EMPTY_STATEMENTS_DATA, new Date()));
    expect(json.version).toBe(4);
    expect(json.data.bascule).toEqual(data.bascule);
    expect(json.data.expenses).toEqual(expenses);
  });
  it("round-trips populated expenses", () => {
    const full = { ...data, expenses };
    expect(parseBackup(serializeBackup(full, EMPTY_STATEMENTS_DATA, new Date()))).toMatchObject({ ok: true, data: full });
  });
  it("accepts a v2 backup and fills empty expenses", () => {
    const { expenses: _e, ...v2data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 2, exportedAt: "2026-01-01T00:00:00.000Z", data: v2data });
    expect(parseBackup(text)).toEqual({ ok: true, data, statements: null, exportedAt: "2026-01-01T00:00:00.000Z" });
  });
  it("rejects an invalid v3 expenses block", () => {
    const wrap = (e: unknown) => JSON.stringify({ app: "finance-raven", version: 3, exportedAt: "x", data: { ...data, expenses: e } });
    const noPrice = { purchases: [], subscriptions: [{ ...expenses.subscriptions[0], prices: [] }] };
    const negative = { purchases: [{ ...expenses.purchases[0], amount: -1 }], subscriptions: [] };
    const badPeriod = { purchases: [], subscriptions: [{ ...expenses.subscriptions[0], prices: [{ ...expenses.subscriptions[0].prices[0], period: "hebdo" }] }] };
    for (const bad of [noPrice, negative, badPeriod, { purchases: [] }]) {
      expect(parseBackup(wrap(bad))).toEqual({ ok: false, error: BACKUP_ERRORS.invalid });
    }
    expect(parseBackup(wrap(expenses)).ok).toBe(true);
  });
  it("round-trips a populated bascule", () => {
    const full: AppData = {
      ...data,
      bascule: {
        ...defaultBascule(),
        activities: [makeActivity({ sourceIds: ["s1"] })],
        projections: [{ sourceId: "s1", lagMonths: 1, segments: [makeSegment({ to: "2027-02-10", currency: "USD" })] }],
        scenarios: [{ year: 2027, revenueOverride: null, annualCharges: 500, salaryShare: 0.4, dividendShare: 0.6, fiscalParts: 2, otherHouseholdIncome: null }],
        charges: [{ id: "c1", year: 2026, label: "Logiciels", amount: 600 }],
        accountantMeetingDate: "2027-03-20",
        goals: "Objectifs",
      },
    };
    expect(parseBackup(serializeBackup(full, EMPTY_STATEMENTS_DATA, new Date()))).toMatchObject({ ok: true, data: full });
  });
  it("accepts a v1 backup and fills the default bascule", () => {
    const { bascule: _b, expenses: _e, ...v1data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 1, exportedAt: "2026-01-01T00:00:00.000Z", data: v1data });
    expect(parseBackup(text)).toEqual({ ok: true, data, statements: null, exportedAt: "2026-01-01T00:00:00.000Z" });
  });
  it("rejects projections and activities pointing to unknown sources", () => {
    const projection = { ...data, bascule: { ...defaultBascule(), projections: [{ sourceId: "ghost", lagMonths: 0 as const, segments: [] }] } };
    const activity = { ...data, bascule: { ...defaultBascule(), activities: [makeActivity({ sourceIds: ["ghost"] })] } };
    for (const broken of [projection, activity]) {
      expect(parseBackup(serializeBackup(broken, EMPTY_STATEMENTS_DATA, new Date()))).toEqual({ ok: false, error: BACKUP_ERRORS.orphanBascule });
    }
  });
  it("rejects a segment ending before it starts and accepts an equal end", () => {
    const withSegment = (to: string): AppData => ({
      ...data,
      bascule: {
        ...defaultBascule(),
        projections: [{ sourceId: "s1", lagMonths: 0, segments: [makeSegment({ from: "2027-03-10", to })] }],
      },
    });
    expect(parseBackup(serializeBackup(withSegment("2027-03-09"), EMPTY_STATEMENTS_DATA, new Date())).ok).toBe(false);
    expect(parseBackup(serializeBackup(withSegment("2027-03-10"), EMPTY_STATEMENTS_DATA, new Date())).ok).toBe(true);
  });

  it("accepts a v3 backup with statements null", () => {
    const text = JSON.stringify({ app: "finance-raven", version: 3, exportedAt: "2026-01-01T00:00:00.000Z", data });
    expect(parseBackup(text)).toEqual({ ok: true, data, statements: null, exportedAt: "2026-01-01T00:00:00.000Z" });
  });
  it("round-trips populated statements data", () => {
    const populated = {
      accounts: [account()], statements: [statement()], transactions: [transaction()], balances: [balance()], mappings: [],
    };
    const parsed = parseBackup(serializeBackup(data, populated, new Date()));
    expect(parsed).toMatchObject({ ok: true, data, statements: populated });
    expect(parsed.ok && "statements" in parsed.data).toBe(false);
  });
  it("rejects statements data referencing an unknown account", () => {
    const base = { accounts: [account()], statements: [statement()], transactions: [transaction()], balances: [balance()], mappings: [] };
    const broken = [
      { ...base, transactions: [transaction({ accountId: "ghost" })] },
      { ...base, statements: [statement({ accountId: "ghost" })] },
      { ...base, balances: [balance({ accountId: "ghost" })] },
    ];
    for (const statements of broken) {
      expect(parseBackup(serializeBackup(data, statements, new Date()))).toEqual({ ok: false, error: BACKUP_ERRORS.orphanStatements });
    }
  });
});

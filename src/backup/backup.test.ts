import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EMPTY_STATEMENTS_DATA } from "../data/statements/emptyStatementsData";
import { account, balance, statement, transaction } from "../data/statements/testing/statementsFixtures";
import { makeActivity, makeEntry, makeProfile, makeSegment } from "../domain/testing/fixtures";
import { defaultPatrimoine } from "../domain/assets";
import type { PatrimoineData } from "../domain/assets";
import { defaultCaisses } from "../domain/caisses";
import { defaultGuide } from "../domain/guide";
import type { CaissesData } from "../domain/caisses";
import { defaultBascule, defaultBudgetData, defaultControlData, defaultExpenses } from "../store/defaults";
import { BACKUP_VERSION } from "./backup.constants";
import type { AppData } from "../store/appStore.types";
import { BACKUP_ERRORS, parseBackup, serializeBackup } from "./backup";

const data: AppData = {
  profile: makeProfile({ otherIncomeByYear: { "2026": 1200 } }),
  sources: [{ id: "s1", name: "Client", currency: "USD", zone: "HORS_UE" }],
  entries: [makeEntry({ sourceId: "s1", currency: "USD", eurReceived: 870 })],
  paid: { urssaf: { "m24320-24323": true }, ir: { "2026": false }, cfe: {} },
  bascule: defaultBascule(),
  expenses: defaultExpenses(),
  caisses: defaultCaisses(),
  patrimoine: defaultPatrimoine(),
  budget: defaultBudgetData(),
  control: defaultControlData(),
  guide: defaultGuide(),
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
    expect(parsed).toEqual({ ok: true, data, statements: EMPTY_STATEMENTS_DATA, hasBudget: true, hasPatrimoine: true, hasGuide: true, exportedAt: "2026-10-09T10:00:00.000Z" });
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
  it("writes the current version including bascule, expenses, caisses, budget and patrimoine", () => {
    const json = JSON.parse(serializeBackup({ ...data, expenses }, EMPTY_STATEMENTS_DATA, new Date()));
    expect(json.version).toBe(BACKUP_VERSION);
    expect(json.version).toBe(9);
    expect(json.data.patrimoine).toEqual(defaultPatrimoine());
    expect(json.data.control).toEqual(data.control);
    expect(json.data.caisses).toEqual(defaultCaisses());
    expect(json.data.budget).toEqual(data.budget);
    expect(json.data.bascule).toEqual(data.bascule);
    expect(json.data.expenses).toEqual(expenses);
  });
  it("round-trips populated expenses", () => {
    const full = { ...data, expenses };
    expect(parseBackup(serializeBackup(full, EMPTY_STATEMENTS_DATA, new Date()))).toMatchObject({ ok: true, data: full });
  });
  it("accepts a v2 backup and fills empty expenses", () => {
    const { expenses: _e, budget: _g, ...v2data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 2, exportedAt: "2026-01-01T00:00:00.000Z", data: v2data });
    expect(parseBackup(text)).toEqual({ ok: true, data, statements: null, hasBudget: false, hasPatrimoine: false, hasGuide: false, exportedAt: "2026-01-01T00:00:00.000Z" });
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
    const { bascule: _b, expenses: _e, budget: _g, ...v1data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 1, exportedAt: "2026-01-01T00:00:00.000Z", data: v1data });
    expect(parseBackup(text)).toEqual({ ok: true, data, statements: null, hasBudget: false, hasPatrimoine: false, hasGuide: false, exportedAt: "2026-01-01T00:00:00.000Z" });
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
    const { budget: _g, ...v3data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 3, exportedAt: "2026-01-01T00:00:00.000Z", data: v3data });
    expect(parseBackup(text)).toEqual({ ok: true, data, statements: null, hasBudget: false, hasPatrimoine: false, hasGuide: false, exportedAt: "2026-01-01T00:00:00.000Z" });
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

  it("round-trips a populated budget and statements with categories", () => {
    const budget: AppData["budget"] = {
      ...defaultBudgetData(),
      totalTarget: 1800,
      rules: [{ id: "r1", match: "CASINO", categoryId: "courses", accountId: null, sign: "debit", priority: 1, createdAt: "2026-12-01T00:00:00.000Z" }],
      debts: [{
        id: "d1", creditor: "Ami", amount: 500, startDate: "2026-01-01",
        schedule: { monthlyAmount: 50, firstDueDate: "2026-02-05" },
        repayments: [{ id: "rp1", date: "2026-02-05", amount: 50, transactionId: null }],
      }],
    };
    const populated = { ...EMPTY_STATEMENTS_DATA, accounts: [account()], transactions: [transaction({ categoryId: "courses" })] };
    const full = { ...data, budget };
    expect(parseBackup(serializeBackup(full, populated, new Date()))).toMatchObject({ ok: true, data: full, statements: populated });
  });
  it("accepts a v4 backup and gives it the default budget, even when transactions lack the new fields", () => {
    const { budget: _g, ...v4data } = data;
    const { categoryRuleId: _r, expenseRef: _x, ...legacyTx } = transaction();
    const statements = { accounts: [account()], statements: [statement()], transactions: [legacyTx], balances: [balance()], mappings: [] };
    const text = JSON.stringify({ app: "finance-raven", version: 4, exportedAt: "2026-01-01T00:00:00.000Z", data: { ...v4data, statements } });
    const parsed = parseBackup(text);
    expect(parsed).toMatchObject({ ok: true, data, hasBudget: false, hasPatrimoine: false, hasGuide: false });
    expect(parsed.ok && parsed.statements?.transactions[0]).toMatchObject({ categoryRuleId: null, expenseRef: null });
  });
  it("accepts a v5 backup with caisses and gives it the default budget", () => {
    const { budget: _g, ...v5data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 5, exportedAt: "2026-01-01T00:00:00.000Z", data: { ...v5data, statements: EMPTY_STATEMENTS_DATA } });
    expect(parseBackup(text)).toMatchObject({ ok: true, data: { caisses: data.caisses, budget: defaultBudgetData() } });
  });
  it("rejects a v6 backup referencing an unknown category", () => {
    const rule = { id: "r1", match: "X", categoryId: "ghost", accountId: null, sign: null, priority: 1, createdAt: "2026-12-01T00:00:00.000Z" };
    const purchase = { id: "p1", date: "2026-10-05", label: "x", amount: 1, currency: "EUR" as const, scope: "pro" as const, categoryId: "ghost", notes: "" };
    const sub = { ...expenses.subscriptions[0], categoryId: "ghost" };
    const broken: AppData[] = [
      { ...data, budget: { ...defaultBudgetData(), rules: [rule] } },
      { ...data, expenses: { purchases: [purchase], subscriptions: [] } },
      { ...data, expenses: { purchases: [], subscriptions: [sub] } },
    ];
    for (const d of broken) {
      expect(parseBackup(serializeBackup(d, EMPTY_STATEMENTS_DATA, new Date()))).toEqual({ ok: false, error: BACKUP_ERRORS.orphanBudget });
    }
    const withTx = { ...EMPTY_STATEMENTS_DATA, accounts: [account()], transactions: [transaction({ categoryId: "ghost" })] };
    expect(parseBackup(serializeBackup(data, withTx, new Date()))).toEqual({ ok: false, error: BACKUP_ERRORS.orphanBudget });
  });
  it("round-trips declarations and journal in v7", () => {
    const control = {
      declarations: [{ id: "d1", periodKey: "m1-2", declaredCa: 100, declaredContributions: 20, filedOn: "2026-11-05", proof: { kind: "file" as const, fileName: "ar.pdf", sha256: "ab", size: 3, mime: "application/pdf", stored: false } }],
      journal: { events: [{ id: "j1", at: "2026-11-05T10:00:00.000Z", kind: "declaration_saved" as const, summary: "x", subjectId: "d1", changes: [{ field: "CA", before: "", after: "100" }] }], dropped: 2 },
    };
    const parsed = parseBackup(serializeBackup({ ...data, control }, EMPTY_STATEMENTS_DATA, new Date()));
    expect(parsed).toMatchObject({ ok: true, data: { control } });
  });
  it("gives v1 to v7 backups the default control data", () => {
    const { control: _c, ...v6data } = data;
    const wrap = (version: number, d: unknown) => JSON.stringify({ app: "finance-raven", version, exportedAt: "x", data: d });
    const results = [
      parseBackup(wrap(7, { ...v6data, statements: EMPTY_STATEMENTS_DATA })),
      parseBackup(wrap(6, (({ patrimoine: _p, ...rest }) => ({ ...rest, statements: EMPTY_STATEMENTS_DATA }))(v6data))),
      parseBackup(wrap(5, (({ budget: _b, ...rest }) => ({ ...rest, statements: EMPTY_STATEMENTS_DATA }))(v6data))),
      parseBackup(wrap(3, (({ budget: _b, ...rest }) => rest)(v6data))),
    ];
    for (const result of results) expect(result).toMatchObject({ ok: true, data: { control: defaultControlData() } });
  });
  it("rejects invalid declarations and journal events", () => {
    const wrap = (control: unknown) => JSON.stringify({ app: "finance-raven", version: 8, exportedAt: "x", data: { ...data, control, statements: EMPTY_STATEMENTS_DATA } });
    const decl = { id: "d1", periodKey: "m1-2", declaredCa: 1, declaredContributions: null, filedOn: "2026-11-05", proof: null };
    const event = { id: "j1", at: "x", kind: "entry_created", summary: "", subjectId: null, changes: [] };
    expect(parseBackup(wrap({ declarations: [decl], journal: { events: [event], dropped: 0 } })).ok).toBe(true);
    for (const bad of [
      { declarations: [{ ...decl, filedOn: "hier" }], journal: { events: [], dropped: 0 } },
      { declarations: [], journal: { events: [{ ...event, kind: "other" }], dropped: 0 } },
      { declarations: [], journal: { events: [], dropped: -1 } },
    ]) {
      expect(parseBackup(wrap(bad))).toEqual({ ok: false, error: BACKUP_ERRORS.invalid });
    }
  });
  it("rejects invalid budget values", () => {
    const wrap = (budget: unknown) => JSON.stringify({ app: "finance-raven", version: 6, exportedAt: "x", data: { ...data, budget, statements: EMPTY_STATEMENTS_DATA } });
    const cats = defaultBudgetData().categories;
    const debt = { id: "d", creditor: "A", amount: 10, startDate: "2026-01-01", schedule: null, repayments: [] };
    expect(parseBackup(wrap(defaultBudgetData())).ok).toBe(true);
    for (const bad of [
      { ...defaultBudgetData(), categories: [{ ...cats[0], monthlyTarget: -1 }] },
      { ...defaultBudgetData(), debts: [{ ...debt, amount: 0 }] },
      { ...defaultBudgetData(), debts: [{ ...debt, repayments: [{ id: "r", date: "2026-01-01", amount: 0, transactionId: null }] }] },
    ]) {
      expect(parseBackup(wrap(bad))).toEqual({ ok: false, error: BACKUP_ERRORS.invalid });
    }
  });
});

const caisses: CaissesData = {
  setupAt: "2026-11-01",
  trackFrom: "2026-11-01",
  envelopes: [
    { id: "e1", label: "Réserve", goal: null, targetDate: null, accountId: null, priority: 0, kind: "reserve_fiscale" },
    { id: "e2", label: "Projets", goal: 500, targetDate: "2027-06-01", accountId: null, priority: 1, kind: "epargne" },
  ],
  allocations: [
    { id: "a1", envelopeId: "e1", date: "2026-11-06", amount: 750, origin: "split", transactionId: null, entryId: "x", taxPaymentRef: null },
  ],
  rule: {
    steps: [
      { kind: "percent_of_gross", envelopeId: "e1", percent: 25 },
      { kind: "remainder", shares: [{ envelopeId: "e2", percent: 100, capAtGoal: true }] },
    ],
  },
  dismissed: ["k1"],
};

const encode = (c: CaissesData) => serializeBackup({ ...data, caisses: c }, EMPTY_STATEMENTS_DATA, new Date());

describe("backup caisses", () => {
  it("round-trips a backup with caisses", () => {
    expect(parseBackup(encode(caisses))).toMatchObject({ ok: true, data: { ...data, caisses } });
  });
  it("gives default caisses to a v4 backup", () => {
    const { caisses: _c, ...v4data } = data;
    const text = JSON.stringify({ app: "finance-raven", version: 4, exportedAt: "2026-01-01T00:00:00.000Z", data: { ...v4data, statements: EMPTY_STATEMENTS_DATA } });
    expect(parseBackup(text)).toMatchObject({ ok: true, data: { caisses: defaultCaisses() } });
  });
  it("rejects an allocation on an unknown envelope", () => {
    const broken = { ...caisses, allocations: [{ ...caisses.allocations[0], envelopeId: "ghost" }] };
    expect(parseBackup(encode(broken))).toEqual({ ok: false, error: BACKUP_ERRORS.orphanCaisses });
  });
  it("rejects a rule step on an unknown envelope", () => {
    const broken = { ...caisses, rule: { steps: [{ kind: "fixed" as const, envelopeId: "ghost", amount: 10 }] } };
    expect(parseBackup(encode(broken))).toEqual({ ok: false, error: BACKUP_ERRORS.orphanCaisses });
  });
  it("rejects a percent out of range", () => {
    const broken = { ...caisses, rule: { steps: [{ kind: "percent_of_gross" as const, envelopeId: "e1", percent: 120 }] } };
    expect(parseBackup(encode(broken)).ok).toBe(false);
  });
});

const patrimoine: PatrimoineData = {
  assets: [
    { id: "a1", label: "Appartement", kind: "immobilier", valueHistory: [{ id: "v1", date: "2026-01-01", amount: 185000 }] },
    { id: "a2", label: "Assurance vie", kind: "placement", valueHistory: [{ id: "v2", date: "2026-06-01", amount: 12000 }, { id: "v3", date: "2026-12-01", amount: 13500.5 }] },
  ],
};

const encodePatrimoine = (p: unknown) => serializeBackup({ ...data, patrimoine: p as PatrimoineData }, EMPTY_STATEMENTS_DATA, new Date());

describe("backup patrimoine", () => {
  it("round-trips a current backup with assets", () => {
    expect(parseBackup(encodePatrimoine(patrimoine))).toMatchObject({ ok: true, data: { ...data, patrimoine } });
  });
  it.each([1, 2, 3, 4, 5, 6])("gives default patrimoine to a v%i backup", (version) => {
    const { patrimoine: _p, ...v5data } = data;
    const keep: Record<number, string[]> = {
      1: ["profile", "sources", "entries", "paid"], 2: ["profile", "sources", "entries", "paid", "bascule"],
      3: ["profile", "sources", "entries", "paid", "bascule", "expenses"],
      4: ["profile", "sources", "entries", "paid", "bascule", "expenses", "statements"],
      5: ["profile", "sources", "entries", "paid", "bascule", "expenses", "caisses", "statements"],
      6: ["profile", "sources", "entries", "paid", "bascule", "expenses", "caisses", "budget", "statements"],
    };
    const full: Record<string, unknown> = { ...v5data, statements: EMPTY_STATEMENTS_DATA };
    const picked = Object.fromEntries(keep[version].map((k) => [k, full[k]]));
    const text = JSON.stringify({ app: "finance-raven", version, exportedAt: "2026-01-01T00:00:00.000Z", data: picked });
    expect(parseBackup(text)).toMatchObject({ ok: true, data: { patrimoine: defaultPatrimoine() } });
  });
  it("writes patrimoine, budget and control in a version 8 backup", () => {
    const json = JSON.parse(encodePatrimoine(patrimoine));
    expect(json.version).toBe(BACKUP_VERSION);
    expect(json.data.patrimoine).toEqual(patrimoine);
    expect(json.data.budget).toEqual(data.budget);
  });
  it("rejects an asset without a label, an empty history, a negative amount or a bad date", () => {
    const asset = patrimoine.assets[0];
    const broken = [
      { ...asset, label: "" },
      { ...asset, valueHistory: [] },
      { ...asset, valueHistory: [{ id: "v1", date: "2026-01-01", amount: -1 }] },
      { ...asset, valueHistory: [{ id: "v1", date: "01/01/2026", amount: 1 }] },
      { ...asset, kind: "or" },
      { ...asset, id: "" },
    ];
    for (const a of broken) expect(parseBackup(encodePatrimoine({ assets: [a] })).ok).toBe(false);
  });
  it("rejects calendar invalid value dates", () => {
    const asset = patrimoine.assets[0];
    for (const date of ["2026-02-31", "2026-13-45"]) {
      const a = { ...asset, valueHistory: [{ id: "v1", date, amount: 1 }] };
      expect(parseBackup(encodePatrimoine({ assets: [a] })).ok).toBe(false);
    }
  });
  it("sorts a history and keeps the last value of a date", () => {
    const asset = {
      ...patrimoine.assets[0],
      valueHistory: [
        { id: "v1", date: "2026-06-01", amount: 3 }, { id: "v2", date: "2026-01-01", amount: 1 }, { id: "v3", date: "2026-06-01", amount: 4 },
      ],
    };
    const result = parseBackup(encodePatrimoine({ assets: [asset] }));
    expect(result.ok && result.data.patrimoine.assets[0].valueHistory).toEqual([
      { id: "v2", date: "2026-01-01", amount: 1 }, { id: "v3", date: "2026-06-01", amount: 4 },
    ]);
  });
  it("accepts the shipped fixture with assets", () => {
    const text = readFileSync("fixtures/patrimoine/backup-with-assets.json", "utf8");
    const result = parseBackup(text);
    expect(result.ok && result.data.patrimoine.assets.map((a) => a.label)).toEqual(["Maison de campagne", "PEA"]);
  });
});

describe("backup guide", () => {
  const guide = { skippedSteps: ["budget" as const], checklistHidden: true, tour: "done" as const, hiddenIntros: ["accueil"] };
  const wrap = (version: number, d: unknown) => JSON.stringify({ app: "finance-raven", version, exportedAt: "x", data: d });
  it("round-trips the guide in a version 9 backup", () => {
    const json = JSON.parse(serializeBackup({ ...data, guide }, EMPTY_STATEMENTS_DATA, new Date()));
    expect(json.version).toBe(9);
    expect(json.data.guide).toEqual(guide);
    expect(parseBackup(JSON.stringify(json))).toMatchObject({ ok: true, data: { guide }, hasGuide: true });
  });
  it("parses a version 8 backup without a guide and flags it", () => {
    const { guide: _g, ...v8data } = data;
    const parsed = parseBackup(wrap(8, { ...v8data, statements: EMPTY_STATEMENTS_DATA }));
    expect(parsed).toMatchObject({ ok: true, data: { guide: defaultGuide() }, hasGuide: false });
  });
  it("rejects an invalid guide in a version 9 backup", () => {
    for (const bad of [{ ...guide, tour: "soon" }, { ...guide, skippedSteps: ["nope"] }, { ...guide, hiddenIntros: [1] }, { ...guide, checklistHidden: "x" }]) {
      expect(parseBackup(wrap(9, { ...data, guide: bad, statements: EMPTY_STATEMENTS_DATA }))).toEqual({ ok: false, error: BACKUP_ERRORS.invalid });
    }
  });
});


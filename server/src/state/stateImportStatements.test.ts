import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { StatementsData } from "../../../src/domain/statements/statements.types";
import { serializeBackup } from "../../../src/backup/backup";
import { buildDemoData } from "../../../src/store/demo";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { importBody, makeAccount, makeTransaction } from "../../test/statementsFixtures";
import { statementsClient } from "../../test/statementsHttp";

let h: Harness;
let cookie = "";
let api: ReturnType<typeof statementsClient>;
beforeAll(async () => {
  h = await createHarness();
  cookie = (await loginAs(h.deps)).cookie;
  api = statementsClient(h, cookie);
});
afterAll(async () => {
  await h.t.close();
});

const demo = buildDemoData("2026-10-09");
const NOW = new Date("2026-10-09T10:00:00Z");
const importText = (text: string) =>
  h.app.request("/api/state/import", { method: "POST", headers: { cookie, "content-type": "application/json" }, body: text });
const exportData = async () => (await (await api.get("/api/statements-data")).json()) as StatementsData;

function withVersion3(text: string): string {
  const json = JSON.parse(text);
  const { statements: _s, ...rest } = json.data;
  return JSON.stringify({ ...json, version: 3, data: rest });
}

const backupData: StatementsData = {
  accounts: [makeAccount("bk")],
  statements: [],
  transactions: [makeTransaction("bt1", "bk"), makeTransaction("bt2", "bk", { amount: 12.34 })],
  balances: [],
  mappings: [],
};

describe("state import of a v5 backup", () => {
  it("stores the budget and the transactions with their categories and links", async () => {
    const base = buildDemoData("2026-10-09");
    const category = { id: "c-sport", label: "Sport", scope: "perso" as const, monthlyTarget: 25, archived: false };
    const budget = {
      ...base.budget,
      categories: [...base.budget.categories, category],
      totalTarget: 900,
      rules: [
        { id: "r1", match: "salle", categoryId: "c-sport", accountId: null, sign: null, priority: 0, createdAt: "2026-10-01T00:00:00.000Z" },
      ],
    };
    const data: StatementsData = {
      accounts: [makeAccount("v5")],
      statements: [],
      transactions: [
        makeTransaction("v5a", "v5", { categoryId: "c-sport", categoryRuleId: "r1" }),
        makeTransaction("v5b", "v5", { categoryId: "c-sport", expenseRef: "purchase:p1" }),
      ],
      balances: [],
      mappings: [],
    };
    const res = await importText(serializeBackup({ ...base, budget }, data, NOW));
    expect(res.status).toBe(200);
    const doc = await res.json();
    expect(doc.data.budget).toEqual(budget);
    expect(await exportData()).toEqual(data);
  });

  it("rejects a v5 backup whose transaction category is unknown and keeps the state", async () => {
    const before = await (await api.get("/api/state")).json();
    const base = buildDemoData("2026-10-09");
    const data: StatementsData = {
      accounts: [makeAccount("v5x")],
      statements: [],
      transactions: [makeTransaction("v5x1", "v5x", { categoryId: "ghost-category" })],
      balances: [],
      mappings: [],
    };
    const res = await importText(serializeBackup(base, data, NOW));
    expect(res.status).toBe(400);
    expect(await (await api.get("/api/state")).json()).toEqual(before);
  });
});

describe("state import and statements data", () => {
  it("replaces the statements data with a v4 backup", async () => {
    await api.send("PUT", "/api/accounts/old", makeAccount("old"));
    await api.send("POST", "/api/statements/import", importBody("so", "old", null, [makeTransaction("ot", "old")]));
    const res = await importText(serializeBackup(demo, backupData, NOW));
    expect(res.status).toBe(200);
    expect(await exportData()).toEqual(backupData);
  });

  it("leaves the statements data untouched with a v3 backup", async () => {
    const res = await importText(withVersion3(serializeBackup(demo, { ...backupData, transactions: [], accounts: [] }, NOW)));
    expect(res.status).toBe(200);
    expect(await exportData()).toEqual(backupData);
  });

  it("leaves the state untouched when the statements data is invalid", async () => {
    const before = await (await api.get("/api/state")).json();
    const text = JSON.parse(serializeBackup(demo, backupData, NOW));
    text.data.statements.transactions.push(makeTransaction("bt1", "bk"));
    expect((await importText(JSON.stringify(text))).status).toBe(400);
    expect(await (await api.get("/api/state")).json()).toEqual(before);
    expect(await exportData()).toEqual(backupData);
  });

  it("rejects a v4 backup with an unknown account", async () => {
    const bad = { ...backupData, transactions: [makeTransaction("bt3", "ghost")] };
    const res = await importText(serializeBackup(demo, bad, NOW));
    expect(res.status).toBe(400);
    expect(await exportData()).toEqual(backupData);
  });
});

describe("state import without a budget", () => {
  const custom = { ...demo.budget, totalTarget: 777 };
  const empty: StatementsData = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };
  const withoutBudget = (text: string, version: number, keepStatements: boolean) => {
    const json = JSON.parse(text);
    const { budget: _b, statements, ...rest } = json.data;
    return JSON.stringify({ ...json, version, data: keepStatements ? { ...rest, statements } : rest });
  };

  it("keeps the current budget with a v3 backup, which leaves the statements untouched", async () => {
    expect((await importText(serializeBackup({ ...demo, budget: custom }, empty, NOW))).status).toBe(200);
    const res = await importText(withoutBudget(serializeBackup(demo, empty, NOW), 3, false));
    expect(res.status).toBe(200);
    expect((await res.json()).data.budget.totalTarget).toBe(777);
  });

  it("gives the default budget to a v4 backup that replaces the statements", async () => {
    const res = await importText(withoutBudget(serializeBackup(demo, empty, NOW), 4, true));
    expect(res.status).toBe(200);
    expect((await res.json()).data.budget.totalTarget).toBeNull();
  });
});

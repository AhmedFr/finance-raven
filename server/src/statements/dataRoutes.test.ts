import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { StatementsData } from "../../../src/domain/statements/statements.types";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { importBody, makeAccount, makeBalance, makeMapping, makeTransaction } from "../../test/statementsFixtures";
import { statementsClient } from "../../test/statementsHttp";

let h: Harness;
let api: ReturnType<typeof statementsClient>;
const fileA = Buffer.from("fichier a");
const fileB = Buffer.from("fichier b");

beforeAll(async () => {
  h = await createHarness();
  api = statementsClient(h, (await loginAs(h.deps)).cookie);
  await api.send("PUT", "/api/accounts/acc", makeAccount("acc"));
  await api.send("POST", "/api/statements/import", importBody("sA", "acc", fileA, [makeTransaction("t1", "acc")]));
  await api.send("POST", "/api/statements/import", importBody("sB", "acc", fileB, [makeTransaction("t2", "acc")]));
  await api.send("PUT", "/api/mappings/m1", makeMapping("m1", "Banque"));
});
afterAll(async () => {
  await h.t.close();
});

const exportData = async () => (await (await api.get("/api/statements-data")).json()) as StatementsData;

describe("statements data export and replace", () => {
  it("exports everything", async () => {
    const data = await exportData();
    expect(data.accounts).toHaveLength(1);
    expect(data.statements.map((s) => s.id)).toEqual(["sA", "sB"]);
    expect(data.transactions.map((t) => t.id)).toEqual(["t1", "t2"]);
    expect(data.mappings).toHaveLength(1);
  });

  it("replaces all data and keeps the files of the statements still present", async () => {
    const before = await exportData();
    const next: StatementsData = {
      accounts: [makeAccount("acc2")],
      statements: before.statements.filter((s) => s.id === "sA").map((s) => ({ ...s, accountId: "acc2" })),
      transactions: [makeTransaction("t9", "acc2", { statementId: "sA" })],
      balances: [makeBalance("b9", "acc2")],
      mappings: [],
    };
    expect((await api.send("PUT", "/api/statements-data", next)).status).toBe(204);
    const after = await exportData();
    expect(after).toEqual(next);
    const kept = await api.get("/api/statements/sA/file");
    expect(Buffer.from(await kept.arrayBuffer()).equals(fileA)).toBe(true);
    expect((await api.get("/api/statements/sB/file")).status).toBe(404);
  });

  it("round trips categoryRuleId and expenseRef through a replace", async () => {
    const before = await exportData();
    const next: StatementsData = {
      ...before,
      transactions: [
        makeTransaction("tr1", "acc2", { categoryId: "c1", categoryRuleId: "r1", expenseRef: "purchase:p1" }),
        makeTransaction("tr2", "acc2"),
      ],
    };
    expect((await api.send("PUT", "/api/statements-data", next)).status).toBe(204);
    expect(await exportData()).toEqual(next);
  });

  it("flags statements without a stored file as hasFile false", async () => {
    const before = await exportData();
    const next: StatementsData = {
      ...before,
      statements: [...before.statements, { ...before.statements[0]!, id: "sNew", hasFile: true }],
    };
    await api.send("PUT", "/api/statements-data", next);
    const after = await exportData();
    expect(after.statements.find((s) => s.id === "sNew")?.hasFile).toBe(false);
    expect(after.statements.find((s) => s.id === "sA")?.hasFile).toBe(true);
  });

  it("rejects dangling references and leaves data untouched", async () => {
    const before = await exportData();
    const bad = { ...before, transactions: [makeTransaction("tx", "ghost")] };
    expect((await api.send("PUT", "/api/statements-data", bad)).status).toBe(400);
    expect(await exportData()).toEqual(before);
  });

  it("empties everything with empty data", async () => {
    const empty: StatementsData = { accounts: [], statements: [], transactions: [], balances: [], mappings: [] };
    expect((await api.send("PUT", "/api/statements-data", empty)).status).toBe(204);
    expect(await exportData()).toEqual(empty);
    expect((await api.get("/api/statements/sA/file")).status).toBe(404);
  });
});

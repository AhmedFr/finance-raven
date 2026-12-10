import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { StatementsData } from "../../../src/domain/statements/statements.types";
import { serializeBackup } from "../../../src/backup/backup";
import { buildDemoData } from "../../../src/store/demo";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { importBody, makeAccount, makeBalance, makeStatement, makeTransaction } from "../../test/statementsFixtures";
import { statementsClient } from "../../test/statementsHttp";
import { statementFiles } from "../db/schema";

let h: Harness;
let cookie = "";
let api: ReturnType<typeof statementsClient>;
beforeAll(async () => {
  h = await createHarness();
  cookie = (await loginAs(h.deps)).cookie;
  api = statementsClient(h, cookie);
  await api.send("PUT", "/api/accounts/acc", makeAccount("acc"));
});
afterAll(async () => {
  await h.t.close();
});

const file = Buffer.from("a;b\n1;2\n");
const exportData = async () => (await (await api.get("/api/statements-data")).json()) as StatementsData;
const base: StatementsData = {
  accounts: [makeAccount("acc")],
  statements: [],
  transactions: [],
  balances: [],
  mappings: [],
};

describe("mime and download headers", () => {
  it("rejects an invalid mime at import", async () => {
    const body = importBody("m1", "acc", file, []);
    const poisoned = { ...body, file: { ...body.file!, mime: "text/csv\r\nX-Evil: 1" } };
    expect((await api.send("POST", "/api/statements/import", poisoned)).status).toBe(400);
  });

  it("falls back to octet-stream when the stored mime is not a valid header value", async () => {
    expect((await api.send("POST", "/api/statements/import", importBody("m2", "acc", file, []))).status).toBe(200);
    await h.t.db.update(statementFiles).set({ mime: "text/csv\r\nX-Evil: 1" }).where(eq(statementFiles.statementId, "m2"));
    const res = await api.get("/api/statements/m2/file");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/octet-stream");
  });

  it("percent-encodes quotes, parentheses and asterisks in filename*", async () => {
    const body = importBody("m3", "acc", file, []);
    const named = { ...body, statement: { ...body.statement, fileName: "re'le(v)e*.csv" } };
    expect((await api.send("POST", "/api/statements/import", named)).status).toBe(200);
    const disposition = (await api.get("/api/statements/m3/file")).headers.get("content-disposition")!;
    expect(disposition).toContain("filename*=UTF-8''re%27le%28v%29e%2A.csv");
  });
});

describe("duplicates in statements data", () => {
  const cases: [string, StatementsData][] = [
    ["account ids", { ...base, accounts: [makeAccount("acc"), makeAccount("acc")] }],
    [
      "statement ids",
      { ...base, statements: [makeStatement("d1", "acc", file), makeStatement("d1", "acc", file)] },
    ],
    ["transaction ids", { ...base, transactions: [makeTransaction("t", "acc"), makeTransaction("t", "acc", { fingerprint: "x" })] }],
    ["fingerprints", { ...base, transactions: [makeTransaction("t1", "acc", { fingerprint: "f" }), makeTransaction("t2", "acc", { fingerprint: "f" })] }],
    ["balance ids", { ...base, balances: [makeBalance("b", "acc"), makeBalance("b", "acc")] }],
  ];

  it.each(cases)("rejects duplicate %s with 400 and writes nothing", async (_name, data) => {
    const before = await exportData();
    expect((await api.send("PUT", "/api/statements-data", data)).status).toBe(400);
    expect(await exportData()).toEqual(before);
  });

  it("rejects a v4 import with duplicates and keeps the state", async () => {
    const before = await exportData();
    const bad = { ...base, transactions: [makeTransaction("t1", "acc", { fingerprint: "f" }), makeTransaction("t2", "acc", { fingerprint: "f" })] };
    const text = serializeBackup(buildDemoData("2026-10-09"), bad, new Date("2026-10-09T10:00:00Z"));
    const res = await h.app.request("/api/state/import", {
      method: "POST",
      headers: { cookie, "content-type": "application/json" },
      body: text,
    });
    expect(res.status).toBe(400);
    expect(await exportData()).toEqual(before);
  });
});

describe("account removal with references", () => {
  it("refuses an account that only has a statement", async () => {
    await api.send("PUT", "/api/accounts/s-only", makeAccount("s-only"));
    expect((await api.send("POST", "/api/statements/import", importBody("so", "s-only", null, []))).status).toBe(200);
    expect(await (await api.remove("/api/accounts/s-only")).json()).toEqual({ removed: false });
  });

  it("refuses an account that only has a balance snapshot", async () => {
    await api.send("PUT", "/api/accounts/b-only", makeAccount("b-only"));
    const body = importBody("bo", "b-only", null, [], { balances: [makeBalance("bb", "b-only")] });
    expect((await api.send("POST", "/api/statements/import", body)).status).toBe(200);
    expect(await (await api.remove("/api/accounts/b-only")).json()).toEqual({ removed: false });
    const ids = ((await (await api.get("/api/accounts")).json()).accounts as { id: string }[]).map((a) => a.id);
    expect(ids).toContain("b-only");
  });
});

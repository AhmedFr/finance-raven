import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MAX_STATEMENT_FILE_BYTES } from "../../../src/instance/api/statementsContract";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { importBody, makeAccount, makeBalance, makeStatement, makeTransaction } from "../../test/statementsFixtures";
import { statementsClient } from "../../test/statementsHttp";

let h: Harness;
let api: ReturnType<typeof statementsClient>;
beforeAll(async () => {
  h = await createHarness();
  api = statementsClient(h, (await loginAs(h.deps)).cookie);
  await api.send("PUT", "/api/accounts/acc", makeAccount("acc"));
});
afterAll(async () => {
  await h.t.close();
});

const csv = Buffer.from("Jour;Operation\n2026-11-03;Café été\n", "utf-8");
const listTransactions = async () => (await (await api.get("/api/transactions")).json()).transactions as { id: string }[];

describe("statements import", () => {
  it("stores the statement, the file, transactions and balances", async () => {
    const body = importBody("s1", "acc", csv, [makeTransaction("t1", "acc"), makeTransaction("t2", "acc", { amount: 3000.1 })], {
      balances: [makeBalance("b1", "acc", { statementId: "s1" })],
    });
    const res = await api.send("POST", "/api/statements/import", body);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ inserted: 2, skipped: 0 });
    const statements = (await (await api.get("/api/statements")).json()).statements;
    expect(statements).toEqual([{ ...body.statement, hasFile: true }]);
    expect((await listTransactions()).map((t) => t.id)).toEqual(["t1", "t2"]);
    expect((await (await api.get("/api/balances")).json()).balances).toHaveLength(1);
  });

  it("returns the stored file with the same bytes", async () => {
    const res = await api.get("/api/statements/s1/file");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("text/csv");
    expect(res.headers.get("content-disposition")).toContain("attachment");
    expect(Buffer.from(await res.arrayBuffer()).equals(csv)).toBe(true);
    expect((await api.get("/api/statements/unknown/file")).status).toBe(404);
  });

  it("inserts no duplicate when overlapping transactions are imported twice", async () => {
    const overlap = [makeTransaction("t1b", "acc", { fingerprint: "fp-t1" }), makeTransaction("t4", "acc")];
    const res = await api.send("POST", "/api/statements/import", importBody("s2", "acc", null, overlap));
    expect(await res.json()).toEqual({ inserted: 1, skipped: 1 });
    const again = await api.send("POST", "/api/statements/import", importBody("s2b", "acc", null, overlap));
    expect(await again.json()).toEqual({ inserted: 0, skipped: 2 });
    expect((await listTransactions()).map((t) => t.id)).toEqual(["t1", "t2", "t4"]);
    const statements = (await (await api.get("/api/statements")).json()).statements as { id: string; hasFile: boolean }[];
    expect(statements.find((s) => s.id === "s2")?.hasFile).toBe(false);
    expect((await api.get("/api/statements/s2/file")).status).toBe(404);
  });

  it("applies transfer links to existing transactions", async () => {
    const body = importBody("s4", "acc", null, [], { transferLinks: [{ transactionId: "t1", transferPairId: "pair-1" }] });
    expect((await api.send("POST", "/api/statements/import", body)).status).toBe(200);
    const all = (await (await api.get("/api/transactions")).json()).transactions as { id: string; transferPairId: string | null }[];
    expect(all.find((t) => t.id === "t1")?.transferPairId).toBe("pair-1");
  });

  it("rejects a sha256 that does not match the bytes and stores nothing", async () => {
    const body = importBody("s5", "acc", csv, [makeTransaction("t5", "acc")]);
    const bad = { ...body, statement: { ...body.statement, sha256: "0".repeat(64) } };
    expect((await api.send("POST", "/api/statements/import", bad)).status).toBe(400);
    expect((await listTransactions()).map((t) => t.id)).not.toContain("t5");
  });

  it("answers 413 for an oversize file", async () => {
    const big = Buffer.alloc(MAX_STATEMENT_FILE_BYTES + 1, 97);
    const body = importBody("s6", "acc", big, []);
    const res = await api.send("POST", "/api/statements/import", body);
    expect(res.status).toBe(413);
    expect(await res.json()).toEqual({ error: "payload_too_large" });
  });

  it("accepts a file of exactly the maximum size", async () => {
    const edge = Buffer.alloc(MAX_STATEMENT_FILE_BYTES, 98);
    expect((await api.send("POST", "/api/statements/import", importBody("s7", "acc", edge, []))).status).toBe(200);
  });

  it("rejects malformed base64, an unknown account and foreign transactions", async () => {
    const body = importBody("s8", "acc", csv, []);
    const garbage = { ...body, file: { base64: "***", mime: "text/csv" } };
    expect((await api.send("POST", "/api/statements/import", garbage)).status).toBe(400);
    const orphan = importBody("s9", "nope", null, []);
    expect((await api.send("POST", "/api/statements/import", orphan)).status).toBe(400);
    const foreign = importBody("s10", "acc", null, [makeTransaction("t10", "other")]);
    expect((await api.send("POST", "/api/statements/import", foreign)).status).toBe(400);
  });

  it("answers 409 when the statement id already exists", async () => {
    const again = { statement: makeStatement("s1", "acc", csv), transactions: [], balances: [], transferLinks: [], file: null };
    expect((await api.send("POST", "/api/statements/import", again)).status).toBe(409);
  });

  it("stores categoryRuleId and expenseRef of imported transactions", async () => {
    const tx = makeTransaction("tb1", "acc", { categoryId: "c1", categoryRuleId: "r1", expenseRef: "subscription:sub1" });
    expect((await api.send("POST", "/api/statements/import", importBody("sb1", "acc", null, [tx]))).status).toBe(200);
    const stored = (await listTransactions()).find((t) => t.id === "tb1");
    expect(stored).toMatchObject({ categoryId: "c1", categoryRuleId: "r1", expenseRef: "subscription:sub1" });
  });

  it("stores null for transactions sent without the budget fields (old client)", async () => {
    const { categoryRuleId: _r, expenseRef: _e, ...legacy } = makeTransaction("tb2", "acc");
    const body = { ...importBody("sb2", "acc", null, []), transactions: [{ ...legacy, statementId: "sb2" }] };
    expect((await api.send("POST", "/api/statements/import", body)).status).toBe(200);
    const stored = (await listTransactions()).find((t) => t.id === "tb2");
    expect(stored).toMatchObject({ categoryRuleId: null, expenseRef: null });
  });
});

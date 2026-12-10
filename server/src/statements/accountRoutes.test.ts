import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { importBody, makeAccount, makeTransaction } from "../../test/statementsFixtures";
import { statementsClient } from "../../test/statementsHttp";

let h: Harness;
let api: ReturnType<typeof statementsClient>;
beforeAll(async () => {
  h = await createHarness();
  api = statementsClient(h, (await loginAs(h.deps)).cookie);
});
afterAll(async () => {
  await h.t.close();
});

describe("account routes", () => {
  it("starts empty", async () => {
    expect(await (await api.get("/api/accounts")).json()).toEqual({ accounts: [] });
  });

  it("upserts an account and reads it back with its opening balance", async () => {
    const account = makeAccount("a1", { openingBalance: { date: "2026-11-01", amount: 500.25 } });
    expect((await api.send("PUT", "/api/accounts/a1", account)).status).toBe(200);
    const renamed = { ...account, label: "Renomme" };
    expect((await api.send("PUT", "/api/accounts/a1", renamed)).status).toBe(200);
    expect(await (await api.get("/api/accounts")).json()).toEqual({ accounts: [renamed] });
  });

  it("rejects an id mismatch and an invalid body", async () => {
    expect((await api.send("PUT", "/api/accounts/other", makeAccount("a1"))).status).toBe(400);
    expect((await api.send("PUT", "/api/accounts/a1", { id: "a1" })).status).toBe(400);
  });

  it("removes an empty account and refuses one with transactions", async () => {
    await api.send("PUT", "/api/accounts/a2", makeAccount("a2"));
    expect(await (await api.remove("/api/accounts/a2")).json()).toEqual({ removed: true });
    await api.send("PUT", "/api/accounts/a3", makeAccount("a3"));
    const file = Buffer.from("a;b\n1;2\n");
    await api.send("POST", "/api/statements/import", importBody("s3", "a3", file, [makeTransaction("t3", "a3")]));
    expect(await (await api.remove("/api/accounts/a3")).json()).toEqual({ removed: false });
    const accounts = (await (await api.get("/api/accounts")).json()).accounts as { id: string }[];
    expect(accounts.map((a) => a.id)).toContain("a3");
  });
});

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHarness } from "../../test/appHarness";
import type { Harness } from "../../test/appHarness";
import { loginAs } from "../../test/loginAs";
import { importBody, makeAccount, makeMapping, makeTransaction } from "../../test/statementsFixtures";
import { statementsClient } from "../../test/statementsHttp";

let h: Harness;
let api: ReturnType<typeof statementsClient>;
beforeAll(async () => {
  h = await createHarness();
  api = statementsClient(h, (await loginAs(h.deps)).cookie);
  await api.send("PUT", "/api/accounts/acc", makeAccount("acc"));
  await api.send("POST", "/api/statements/import", importBody("s1", "acc", null, [makeTransaction("t1", "acc"), makeTransaction("t2", "acc")]));
});
afterAll(async () => {
  await h.t.close();
});

describe("transactions patch", () => {
  it("patches only the given links and answers 204", async () => {
    const res = await api.send("PATCH", "/api/transactions", {
      patches: [
        { id: "t1", patch: { entryId: "e1", taxPaymentRef: "urssaf:2026-10" } },
        { id: "t2", patch: { transferPairId: "p1", categoryId: "c1" } },
      ],
    });
    expect(res.status).toBe(204);
    const all = (await (await api.get("/api/transactions")).json()).transactions;
    expect(all[0]).toMatchObject({ id: "t1", entryId: "e1", taxPaymentRef: "urssaf:2026-10", transferPairId: null });
    expect(all[1]).toMatchObject({ id: "t2", transferPairId: "p1", categoryId: "c1" });
  });

  it("clears a link with null", async () => {
    await api.send("PATCH", "/api/transactions", { patches: [{ id: "t1", patch: { entryId: null } }] });
    const all = (await (await api.get("/api/transactions")).json()).transactions;
    expect(all[0]).toMatchObject({ entryId: null, taxPaymentRef: "urssaf:2026-10" });
  });

  it("rejects an invalid body", async () => {
    expect((await api.send("PATCH", "/api/transactions", { patches: [{ id: "t1", patch: { amount: 5 } }, { nope: 1 }] })).status).toBe(400);
  });

  it("round trips categoryRuleId and expenseRef and clears them with null", async () => {
    const res = await api.send("PATCH", "/api/transactions", {
      patches: [{ id: "t1", patch: { categoryId: "c9", categoryRuleId: "r1", expenseRef: "purchase:p1" } }],
    });
    expect(res.status).toBe(204);
    let all = (await (await api.get("/api/transactions")).json()).transactions;
    expect(all[0]).toMatchObject({ categoryId: "c9", categoryRuleId: "r1", expenseRef: "purchase:p1" });
    await api.send("PATCH", "/api/transactions", { patches: [{ id: "t1", patch: { categoryRuleId: null, expenseRef: null } }] });
    all = (await (await api.get("/api/transactions")).json()).transactions;
    expect(all[0]).toMatchObject({ categoryId: "c9", categoryRuleId: null, expenseRef: null });
  });

  it("rejects a malformed expenseRef", async () => {
    const res = await api.send("PATCH", "/api/transactions", { patches: [{ id: "t1", patch: { expenseRef: "bogus" } }] });
    expect(res.status).toBe(400);
  });
});

describe("mappings", () => {
  it("saves a mapping and replaces the other mappings of the same bank", async () => {
    expect((await api.send("PUT", "/api/mappings/m1", makeMapping("m1", "Autre Banque"))).status).toBe(200);
    expect((await api.send("PUT", "/api/mappings/m2", makeMapping("m2", "Autre Banque"))).status).toBe(200);
    await api.send("PUT", "/api/mappings/m3", makeMapping("m3", "Troisieme"));
    const ids = ((await (await api.get("/api/mappings")).json()).mappings as { id: string }[]).map((m) => m.id);
    expect(ids).toEqual(["m2", "m3"]);
  });

  it("round trips the full mapping and updates in place", async () => {
    const updated = { ...makeMapping("m2", "Autre Banque"), delimiter: "," as const };
    await api.send("PUT", "/api/mappings/m2", updated);
    const found = ((await (await api.get("/api/mappings")).json()).mappings as { id: string }[]).find((m) => m.id === "m2");
    expect(found).toEqual(updated);
  });

  it("rejects an id mismatch", async () => {
    expect((await api.send("PUT", "/api/mappings/x", makeMapping("m2", "B"))).status).toBe(400);
  });
});

import { IDBFactory } from "fake-indexeddb";
import { describe, expect, it } from "vitest";
import { EMPTY_STATEMENTS_DATA } from "../emptyStatementsData";
import { account, transaction } from "../testing/statementsFixtures";
import { createLocalRepository } from "./createLocalRepository";

describe("old IndexedDB transactions", () => {
  it("get null categoryRuleId and expenseRef when listed or exported", async () => {
    const repo = createLocalRepository(new IDBFactory());
    const { categoryRuleId: _a, expenseRef: _b, ...legacy } = transaction();
    await repo.replaceAll({ ...EMPTY_STATEMENTS_DATA, accounts: [account()], transactions: [legacy as never] });
    expect((await repo.listTransactions())[0]).toMatchObject({ id: "t1", categoryRuleId: null, expenseRef: null });
    expect((await repo.exportAll()).transactions[0]).toMatchObject({ categoryRuleId: null, expenseRef: null });
  });

  it("keeps the new fields on patched records", async () => {
    const repo = createLocalRepository(new IDBFactory());
    await repo.replaceAll({ ...EMPTY_STATEMENTS_DATA, accounts: [account()], transactions: [transaction()] });
    await repo.patchTransactions([{ id: "t1", patch: { categoryId: "courses", categoryRuleId: "r1", expenseRef: "purchase:p1" } }]);
    expect((await repo.listTransactions())[0]).toMatchObject({ categoryId: "courses", categoryRuleId: "r1", expenseRef: "purchase:p1" });
  });
});

import { IDBFactory } from "fake-indexeddb";
import { beforeEach, describe, expect, it } from "vitest";
import { EMPTY_STATEMENTS_DATA } from "../emptyStatementsData";
import type { StatementsRepository } from "../statementsRepository.types";
import { account, balance, batch, mapping, statement, transaction } from "../testing/statementsFixtures";
import { createLocalRepository } from "./createLocalRepository";

let repo: StatementsRepository;

beforeEach(() => {
  repo = createLocalRepository(new IDBFactory());
});

describe("local repository", () => {
  it("starts empty and reports no rates", async () => {
    expect(await repo.exportAll()).toEqual(EMPTY_STATEMENTS_DATA);
    expect(await repo.listRates("2026-01-01", "2026-12-31")).toEqual([]);
    expect(repo.kind).toBe("local");
  });

  it("saves and updates accounts", async () => {
    await repo.saveAccount(account());
    await repo.saveAccount(account({ label: "Renommé" }));
    expect(await repo.listAccounts()).toEqual([account({ label: "Renommé" })]);
  });

  it("commits an import with statement, transactions and balances", async () => {
    await repo.saveAccount(account());
    expect(await repo.commitImport(batch())).toEqual({ inserted: 2, skipped: 0 });
    expect(await repo.listStatements()).toEqual([statement()]);
    expect(await repo.listTransactions()).toHaveLength(2);
    expect(await repo.listBalances()).toEqual([balance()]);
  });

  it("skips fingerprints already stored for the account on reimport", async () => {
    await repo.saveAccount(account());
    await repo.commitImport(batch());
    const again = batch({
      statement: statement({ id: "st2" }),
      transactions: [
        transaction({ id: "t3", fingerprint: "fp1", statementId: "st2" }),
        transaction({ id: "t4", fingerprint: "fp9", statementId: "st2" }),
      ],
    });
    expect(await repo.commitImport(again)).toEqual({ inserted: 1, skipped: 1 });
    expect(await repo.listTransactions()).toHaveLength(3);
  });

  it("allows the same fingerprint on another account", async () => {
    await repo.saveAccount(account());
    await repo.saveAccount(account({ id: "a2" }));
    await repo.commitImport(batch());
    const other = batch({ transactions: [transaction({ id: "t5", accountId: "a2" })] });
    expect(await repo.commitImport(other)).toEqual({ inserted: 1, skipped: 0 });
  });

  it("applies transfer links to existing transactions", async () => {
    await repo.saveAccount(account());
    await repo.commitImport(batch());
    await repo.commitImport(batch({
      statement: statement({ id: "st2" }),
      transactions: [transaction({ id: "t6", fingerprint: "fp6", transferPairId: "p1" })],
      transferLinks: [{ transactionId: "t1", transferPairId: "p1" }],
    }));
    const stored = await repo.listTransactions();
    expect(stored.find((t) => t.id === "t1")?.transferPairId).toBe("p1");
    expect(stored.find((t) => t.id === "t6")?.transferPairId).toBe("p1");
  });

  it("patches transactions and ignores unknown ids", async () => {
    await repo.saveAccount(account());
    await repo.commitImport(batch());
    await repo.patchTransactions([{ id: "t2", patch: { entryId: "e1", taxPaymentRef: "urssaf:x" } }, { id: "ghost", patch: { entryId: "e2" } }]);
    const stored = await repo.listTransactions();
    expect(stored.find((t) => t.id === "t2")).toMatchObject({ entryId: "e1", taxPaymentRef: "urssaf:x" });
    expect(stored).toHaveLength(2);
  });

  it("refuses to remove an account that has transactions", async () => {
    await repo.saveAccount(account());
    await repo.commitImport(batch());
    expect(await repo.removeAccount("a1")).toBe(false);
    expect(await repo.listAccounts()).toHaveLength(1);
    expect(await repo.listStatements()).toHaveLength(1);
  });

  it("removes an account without transactions with its statements and balances", async () => {
    await repo.saveAccount(account());
    await repo.commitImport(batch({ transactions: [] }));
    expect(await repo.removeAccount("a1")).toBe(true);
    expect(await repo.exportAll()).toEqual(EMPTY_STATEMENTS_DATA);
  });

  it("replaces mappings of the same bank only", async () => {
    await repo.saveMapping(mapping());
    await repo.saveMapping(mapping({ id: "m2", bank: "Autre" }));
    await repo.saveMapping(mapping({ id: "m3", bank: "Seconde" }));
    const stored = await repo.listMappings();
    expect(stored.map((m) => m.id).sort()).toEqual(["m2", "m3"]);
  });

  it("round trips exportAll and replaceAll", async () => {
    await repo.saveAccount(account());
    await repo.commitImport(batch());
    await repo.saveMapping(mapping());
    const data = await repo.exportAll();
    const other = createLocalRepository(new IDBFactory());
    await other.replaceAll(data);
    expect(await other.exportAll()).toEqual(data);
    await other.replaceAll(EMPTY_STATEMENTS_DATA);
    expect(await other.exportAll()).toEqual(EMPTY_STATEMENTS_DATA);
  });

  it("rejects when IndexedDB is unavailable", async () => {
    await expect(createLocalRepository(undefined).listAccounts()).rejects.toThrow();
  });
});

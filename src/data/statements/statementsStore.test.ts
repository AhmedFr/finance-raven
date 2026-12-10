import { beforeEach, describe, expect, it, vi } from "vitest";
import { instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { EMPTY_STATEMENTS_DATA } from "./emptyStatementsData";
import type { StatementsRepository } from "./statementsRepository.types";
import { useStatementsStore } from "./statementsStore";
import { INITIAL_STATEMENTS_STATE } from "./store/initialStatementsState";
import { account, mapping, statement, transaction } from "./testing/statementsFixtures";

type MockRepository = { [K in keyof StatementsRepository]: StatementsRepository[K] extends (...args: never[]) => unknown ? ReturnType<typeof vi.fn> : StatementsRepository[K] };

const repo: MockRepository = {
  kind: "local",
  listAccounts: vi.fn(), listStatements: vi.fn(), listTransactions: vi.fn(), listBalances: vi.fn(), listMappings: vi.fn(),
  saveAccount: vi.fn(), removeAccount: vi.fn(), commitImport: vi.fn(), patchTransactions: vi.fn(), saveMapping: vi.fn(),
  listRates: vi.fn(), exportAll: vi.fn(), replaceAll: vi.fn(),
};

const modes: string[] = [];

vi.mock("./resolveRepository", () => ({
  resolveRepository: async (mode: string) => {
    modes.push(mode);
    return repo;
  },
}));

const setInstance = (email: string | null) =>
  instanceStatusStore.setState({ mode: "instance", user: email ? { email } : null });

beforeEach(() => {
  vi.clearAllMocks();
  modes.length = 0;
  instanceStatusStore.setState({ mode: "local", user: null });
  useStatementsStore.getState().reset();
  repo.listAccounts.mockResolvedValue([account()]);
  repo.listStatements.mockResolvedValue([statement()]);
  repo.listTransactions.mockResolvedValue([transaction()]);
  repo.listBalances.mockResolvedValue([]);
  repo.listMappings.mockResolvedValue([mapping()]);
});

const state = () => useStatementsStore.getState();

describe("statements store", () => {
  it("loads everything once per mode and user", async () => {
    await state().ensureLoaded();
    expect(state()).toMatchObject({ status: "ready", loadedFor: "local:", repositoryKind: "local", accounts: [account()], mappings: [mapping()] });
    await state().ensureLoaded();
    expect(repo.listAccounts).toHaveBeenCalledTimes(1);
  });

  it("reloads when the mode or the user changes", async () => {
    await state().ensureLoaded();
    setInstance("a@b.test");
    await state().ensureLoaded();
    expect(state().loadedFor).toBe("instance:a@b.test");
    setInstance("c@d.test");
    await state().ensureLoaded();
    expect(state().loadedFor).toBe("instance:c@d.test");
    expect(repo.listAccounts).toHaveBeenCalledTimes(3);
    expect(modes).toEqual(["local", "instance", "instance"]);
  });

  it("stays idle in instance mode until a user is signed in", async () => {
    setInstance(null);
    await state().ensureLoaded();
    expect(state().status).toBe("idle");
    expect(repo.listAccounts).not.toHaveBeenCalled();
  });

  it("reports an error and retries on the next ensureLoaded", async () => {
    repo.listAccounts.mockRejectedValueOnce(new Error("boom"));
    await state().ensureLoaded();
    expect(state()).toMatchObject({ status: "error", error: "boom" });
    await state().ensureLoaded();
    expect(state().status).toBe("ready");
  });

  it("ignores a stale load that finishes after a newer one", async () => {
    let release: (v: unknown) => void = () => undefined;
    repo.listAccounts.mockImplementationOnce(() => new Promise((r) => { release = r; }));
    const first = state().ensureLoaded();
    await Promise.resolve();
    setInstance("a@b.test");
    await state().ensureLoaded();
    release([account({ id: "stale" })]);
    await first;
    expect(state().loadedFor).toBe("instance:a@b.test");
    expect(state().accounts).toEqual([account()]);
  });

  it("saves, replaces and removes accounts in state", async () => {
    await state().ensureLoaded();
    repo.saveAccount.mockImplementation(async (a: unknown) => a);
    await state().saveAccount(account({ label: "Nouveau" }));
    expect(state().accounts).toEqual([account({ label: "Nouveau" })]);
    repo.removeAccount.mockResolvedValueOnce(false);
    expect(await state().removeAccount("a1")).toBe(false);
    expect(state().accounts).toHaveLength(1);
    repo.removeAccount.mockResolvedValueOnce(true);
    expect(await state().removeAccount("a1")).toBe(true);
    expect(state().accounts).toEqual([]);
    expect(state().statements).toEqual([]);
  });

  it("keeps one mapping per bank", async () => {
    await state().ensureLoaded();
    repo.saveMapping.mockImplementation(async (m: unknown) => m);
    await state().saveMapping(mapping({ id: "m9" }));
    expect(state().mappings.map((m) => m.id)).toEqual(["m9"]);
  });

  it("commits an import with the file flag and refreshes without flicker", async () => {
    await state().ensureLoaded();
    repo.commitImport.mockResolvedValue({ inserted: 1, skipped: 0 });
    const plan = { statement: statement(), candidates: [], newTransactions: [transaction()], duplicateCount: 0, transferLinks: [], transferCount: 0, balances: [] };
    const file = { bytes: new Uint8Array([1]), mime: "text/csv" };
    expect(await state().commitImport(plan, file)).toEqual({ inserted: 1, skipped: 0 });
    expect(repo.commitImport).toHaveBeenCalledWith(expect.objectContaining({ file, statement: expect.objectContaining({ hasFile: true }) }));
    expect(state().status).toBe("ready");
    expect(repo.listAccounts).toHaveBeenCalledTimes(2);
  });

  it("patches, pairs and unpairs transfers", async () => {
    repo.listTransactions.mockResolvedValue([transaction(), transaction({ id: "t2", fingerprint: "f2" })]);
    await state().ensureLoaded();
    await state().pairTransfer("t1", "t2");
    const pairId = state().transactions[0].transferPairId;
    expect(pairId).toBeTruthy();
    expect(state().transactions[1].transferPairId).toBe(pairId);
    await state().unpairTransfer(pairId as string);
    expect(state().transactions.every((t) => t.transferPairId === null)).toBe(true);
    expect(repo.patchTransactions).toHaveBeenCalledTimes(2);
  });

  it("fetches and merges ECB rates only in instance mode and only for new ranges", async () => {
    await state().ensureRates("2026-11-01", "2026-11-30");
    expect(repo.listRates).not.toHaveBeenCalled();
    setInstance("a@b.test");
    await state().ensureLoaded();
    repo.listRates.mockResolvedValueOnce([{ date: "2026-11-03", currency: "USD", perEur: 1.1 }]);
    await state().ensureRates("2026-11-01", "2026-11-30");
    await state().ensureRates("2026-11-05", "2026-11-20");
    expect(repo.listRates).toHaveBeenCalledTimes(1);
    repo.listRates.mockResolvedValueOnce([{ date: "2026-12-02", currency: "USD", perEur: 1.2 }, { date: "2026-11-03", currency: "USD", perEur: 1.1 }]);
    await state().ensureRates("2026-11-01", "2026-12-31");
    expect(state().rates).toHaveLength(2);
    expect(state().ratesRange).toEqual({ from: "2026-11-01", to: "2026-12-31" });
  });

  it("resets to the initial state", async () => {
    await state().ensureLoaded();
    state().reset();
    expect(state()).toMatchObject(INITIAL_STATEMENTS_STATE);
    expect(EMPTY_STATEMENTS_DATA.accounts).toEqual([]);
  });
});

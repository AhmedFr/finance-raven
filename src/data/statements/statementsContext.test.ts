import { beforeEach, describe, expect, it, vi } from "vitest";
import { instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { useStatementsStore } from "./statementsStore";
import { INITIAL_STATEMENTS_STATE } from "./store/initialStatementsState";
import { account, transaction } from "./testing/statementsFixtures";

const repo = {
  kind: "local" as const,
  listAccounts: vi.fn(), listStatements: vi.fn(), listTransactions: vi.fn(), listBalances: vi.fn(), listMappings: vi.fn(),
  commitImport: vi.fn(),
};

vi.mock("./resolveRepository", () => ({ resolveRepository: async () => repo }));

beforeEach(() => {
  vi.clearAllMocks();
  instanceStatusStore.setState({ mode: "instance", user: { email: "a@x.test" } });
  useStatementsStore.getState().reset();
  repo.listAccounts.mockResolvedValue([account()]);
  repo.listStatements.mockResolvedValue([]);
  repo.listTransactions.mockResolvedValue([transaction()]);
  repo.listBalances.mockResolvedValue([]);
  repo.listMappings.mockResolvedValue([]);
});

describe("statements store context isolation", () => {
  it("clears the data when the user changes with no screen mounted", async () => {
    await useStatementsStore.getState().ensureLoaded();
    expect(useStatementsStore.getState().accounts).toHaveLength(1);
    instanceStatusStore.setState({ user: null });
    expect(useStatementsStore.getState()).toMatchObject({ ...INITIAL_STATEMENTS_STATE });
  });

  it("starts from the empty state when loading for another user", async () => {
    await useStatementsStore.getState().ensureLoaded();
    repo.listAccounts.mockReturnValue(new Promise(() => undefined));
    instanceStatusStore.setState({ user: { email: "b@x.test" } });
    void useStatementsStore.getState().ensureLoaded();
    expect(useStatementsStore.getState()).toMatchObject({ status: "loading", loadedFor: "instance:b@x.test", accounts: [], transactions: [] });
  });

  it("ignores a load that resolves after the user logged out", async () => {
    let resolve: (value: unknown[]) => void = () => undefined;
    repo.listAccounts.mockReturnValue(new Promise((r) => { resolve = r; }));
    const pending = useStatementsStore.getState().ensureLoaded();
    instanceStatusStore.setState({ user: null });
    await useStatementsStore.getState().ensureLoaded();
    resolve([account()]);
    await pending;
    expect(useStatementsStore.getState().accounts).toEqual([]);
    expect(useStatementsStore.getState().loadedFor).toBeNull();
  });

  it("does not throw when the import was committed and the reload failed", async () => {
    const outcome = { added: 1, skipped: 0 };
    repo.commitImport.mockResolvedValue(outcome);
    await useStatementsStore.getState().ensureLoaded();
    repo.listAccounts.mockRejectedValue(new Error("boom"));
    await expect(useStatementsStore.getState().commitImport({ newTransactions: [] } as never, null)).resolves.toBe(outcome);
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { defaultBudget } from "../../domain/budget";
import type { ImportPlan } from "../../domain/statements/statements.types";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import type { StatementsRepository } from "./statementsRepository.types";
import { useStatementsStore } from "./statementsStore";
import { account, statement, transaction } from "./testing/statementsFixtures";

const commitImport = vi.fn();
const repo = {
  kind: "local", listAccounts: vi.fn(), listStatements: vi.fn(), listTransactions: vi.fn(), listBalances: vi.fn(), listMappings: vi.fn(),
  commitImport,
} as unknown as StatementsRepository;

vi.mock("./resolveRepository", () => ({ resolveRepository: async () => repo }));

beforeEach(() => {
  vi.clearAllMocks();
  commitImport.mockResolvedValue({ inserted: 3, skipped: 0 });
  vi.mocked(repo.listAccounts).mockResolvedValue([account()]);
  for (const name of ["listStatements", "listTransactions", "listBalances", "listMappings"] as const) vi.mocked(repo[name]).mockResolvedValue([]);
  useStatementsStore.getState().reset();
  useAppStore.setState({ ...initialState("2026-11-01"), onboarded: true, budget: defaultBudget() });
});

describe("commitImport categorisation", () => {
  it("categorises new rows with the rules and leaves transfers alone", async () => {
    const rule = useAppStore.getState().addRule({ match: "supermarche", categoryId: "courses", accountId: null, sign: null });
    const plan: ImportPlan = {
      statement: statement(), balances: [], transferLinks: [], newTransactions: [
        transaction({ id: "n1", rawLabel: "Supermarché Casino", amount: -10 }),
        transaction({ id: "n2", rawLabel: "Supermarché Casino", amount: -12, transferPairId: "pair" }),
        transaction({ id: "n3", rawLabel: "Boulangerie", amount: -3 }),
      ],
    } as unknown as ImportPlan;
    await useStatementsStore.getState().commitImport(plan, null);
    const sent = commitImport.mock.calls[0][0].transactions;
    expect(sent[0]).toMatchObject({ categoryId: "courses", categoryRuleId: rule.id });
    expect(sent[1]).toMatchObject({ categoryId: null, categoryRuleId: null });
    expect(sent[2]).toMatchObject({ categoryId: null, categoryRuleId: null });
  });
});

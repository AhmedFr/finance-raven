import { vi } from "vitest";
import { defaultBudget } from "../../../domain/budget";
import type { Account, Transaction } from "../../../domain/statements/statements.types";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { useStatementsStore } from "../../statements/statementsStore";
import { applyPatches } from "../../statements/store/applyPatches";
import { account } from "../../statements/testing/statementsFixtures";

export function seedBudgetWorld(transactions: Transaction[], accounts: Account[] = [account({ scope: "perso" })]) {
  useAppStore.setState({ ...initialState("2026-11-01"), onboarded: true, budget: defaultBudget() });
  const patchTransactions = vi.fn(async (patches: Parameters<typeof applyPatches>[1]) => {
    useStatementsStore.setState((s) => ({ transactions: applyPatches(s.transactions, patches) }));
  });
  useStatementsStore.setState({
    status: "ready", loadedFor: "local:", repositoryKind: "local", accounts, transactions, patchTransactions,
    ensureLoaded: vi.fn().mockResolvedValue(undefined), ensureRates: vi.fn().mockResolvedValue(undefined),
  });
  return { patchTransactions };
}

export const stored = (id: string) => useStatementsStore.getState().transactions.find((t) => t.id === id);

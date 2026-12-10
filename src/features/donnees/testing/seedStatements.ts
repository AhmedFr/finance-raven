import { vi } from "vitest";
import { useStatementsStore } from "../../../data/statements";
import type { StatementsActions, StatementsState } from "../../../data/statements";

export function seedStatements(data: Partial<StatementsState> = {}, actions: Partial<StatementsActions> = {}) {
  useStatementsStore.setState({
    status: "ready", loadedFor: "local:", error: null, repositoryKind: "local",
    accounts: [], statements: [], transactions: [], balances: [], mappings: [], rates: [], ratesRange: null,
    ensureLoaded: vi.fn().mockResolvedValue(undefined),
    ensureRates: vi.fn().mockResolvedValue(undefined),
    saveAccount: vi.fn(async (a) => a),
    removeAccount: vi.fn().mockResolvedValue(true),
    saveMapping: vi.fn(async (m) => m),
    commitImport: vi.fn(async (plan) => ({ inserted: plan.newTransactions.length, skipped: 0 })),
    patchTransactions: vi.fn().mockResolvedValue(undefined),
    pairTransfer: vi.fn().mockResolvedValue(undefined),
    unpairTransfer: vi.fn().mockResolvedValue(undefined),
    ...data,
    ...actions,
  });
}

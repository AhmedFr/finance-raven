import { create } from "zustand";
import { categorizeNew } from "../../domain/budget";
import { newId } from "../../lib/newId";
import { useAppStore } from "../../store/appStore";
import { resolveRepository } from "./resolveRepository";
import { applyPatches } from "./store/applyPatches";
import { buildBatch } from "./store/buildBatch";
import { INITIAL_STATEMENTS_STATE } from "./store/initialStatementsState";
import { covers, extend, mergeRates } from "./store/mergeRates";
import { readContext } from "./store/statementsContext";
import { watchContextChanges } from "./store/watchContextChanges";
import type { StatementsStore } from "./statementsStore.types";

const MESSAGE = "Impossible de lire les relevés.";

let loadToken = 0;

export const useStatementsStore = create<StatementsStore>()((set, get) => {
  const repository = () => resolveRepository(readContext().mode);

  const load = async (background = false) => {
    const context = readContext();
    const token = ++loadToken;
    if (!context.ready) {
      set({ ...INITIAL_STATEMENTS_STATE });
      return;
    }
    if (!background) {
      const same = get().loadedFor === context.key;
      set({
        ...INITIAL_STATEMENTS_STATE, status: "loading", loadedFor: context.key,
        rates: same ? get().rates : [], ratesRange: same ? get().ratesRange : null,
        ...(same ? { accounts: get().accounts, statements: get().statements, transactions: get().transactions, balances: get().balances, mappings: get().mappings } : {}),
      });
    }
    try {
      const repo = await resolveRepository(context.mode);
      const [accounts, statements, transactions, balances, mappings] = await Promise.all([
        repo.listAccounts(), repo.listStatements(), repo.listTransactions(), repo.listBalances(), repo.listMappings(),
      ]);
      if (token !== loadToken) return;
      const sameContext = get().loadedFor === context.key;
      set({
        ...INITIAL_STATEMENTS_STATE, status: "ready", loadedFor: context.key, repositoryKind: repo.kind,
        accounts, statements, transactions, balances, mappings,
        rates: sameContext ? get().rates : [], ratesRange: sameContext ? get().ratesRange : null,
      });
    } catch (error) {
      if (token !== loadToken) return;
      set({ ...INITIAL_STATEMENTS_STATE, status: "error", loadedFor: context.key, error: error instanceof Error ? error.message : MESSAGE });
    }
  };

  const patch = async (patches: Parameters<StatementsStore["patchTransactions"]>[0]) => {
    if (patches.length === 0) return;
    await (await repository()).patchTransactions(patches);
    set((s) => ({ transactions: applyPatches(s.transactions, patches) }));
  };

  return {
    ...INITIAL_STATEMENTS_STATE,
    async ensureLoaded() {
      const context = readContext();
      const { status, loadedFor } = get();
      if (!context.ready) {
        loadToken += 1;
        if (loadedFor !== null) set({ ...INITIAL_STATEMENTS_STATE });
        return;
      }
      if (loadedFor === context.key && status !== "error") return;
      await load();
    },
    reload: () => load(),
    reset() {
      loadToken += 1;
      set({ ...INITIAL_STATEMENTS_STATE });
    },
    async ensureRates(from, to) {
      const context = readContext();
      if (context.mode !== "instance" || !context.ready || covers(get().ratesRange, from, to)) return;
      const rates = await (await repository()).listRates(from, to);
      set((s) => ({ rates: mergeRates(s.rates, rates), ratesRange: extend(s.ratesRange, from, to) }));
    },
    async saveAccount(account) {
      const saved = await (await repository()).saveAccount(account);
      set((s) => ({ accounts: [...s.accounts.filter((a) => a.id !== saved.id), saved] }));
      return saved;
    },
    async removeAccount(id) {
      const removed = await (await repository()).removeAccount(id);
      if (removed) {
        set((s) => ({
          accounts: s.accounts.filter((a) => a.id !== id),
          statements: s.statements.filter((x) => x.accountId !== id),
          balances: s.balances.filter((b) => b.accountId !== id),
        }));
      }
      return removed;
    },
    async saveMapping(mapping) {
      const saved = await (await repository()).saveMapping(mapping);
      set((s) => ({ mappings: [...s.mappings.filter((m) => m.bank !== saved.bank && m.id !== saved.id), saved] }));
      return saved;
    },
    async commitImport(plan, file) {
      const { rules, categories } = useAppStore.getState().budget;
      const categorized = { ...plan, newTransactions: categorizeNew(plan.newTransactions, rules, categories) };
      const outcome = await (await repository()).commitImport(buildBatch(categorized, file));
      try {
        await load(true);
      } catch {
        set({ loadedFor: null });
      }
      return outcome;
    },
    patchTransactions: patch,
    async pairTransfer(aId, bId) {
      const transferPairId = newId();
      await patch([{ id: aId, patch: { transferPairId } }, { id: bId, patch: { transferPairId } }]);
    },
    async unpairTransfer(pairId) {
      const linked = get().transactions.filter((t) => t.transferPairId === pairId);
      await patch(linked.map((t) => ({ id: t.id, patch: { transferPairId: null } })));
    },
  };
});

watchContextChanges(useStatementsStore);

import { useCallback, useMemo, useState } from "react";
import { suggestReconciliations } from "../../../../domain/reconciliation";
import { requestProposal } from "../../../caisses/proposal";
import { useAppStore } from "../../../../store/appStore";
import { applySuggestion, useRates, useStatementsData } from "../../data";
import { filterTransactions, NO_FILTERS, type TransactionFilters } from "../filters";
import { PAGE_SIZE } from "./TransactionsScreen.constants";

export function useTransactionsModel() {
  const data = useStatementsData();
  const { ecb } = useRates();
  const entries = useAppStore((s) => s.entries);
  const sources = useAppStore((s) => s.sources);
  const profile = useAppStore((s) => s.profile);
  const paid = useAppStore((s) => s.paid);
  const [filters, setFilters] = useState<TransactionFilters>(NO_FILTERS);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [notice, setNotice] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);

  const suggestions = useMemo(
    () => suggestReconciliations({ transactions: data.transactions, accounts: data.accounts, entries, sources, profile, paid, rates: ecb }),
    [data.transactions, data.accounts, entries, sources, profile, paid, ecb],
  );
  const suggestedIds = useMemo(() => new Set(suggestions.map((s) => s.transactionId)), [suggestions]);
  const filtered = useMemo(
    () => filterTransactions(data.transactions, filters, { accounts: data.accounts, suggestedIds }),
    [data.transactions, data.accounts, filters, suggestedIds],
  );

  const patchFilters = useCallback((patch: Partial<TransactionFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setLimit(PAGE_SIZE);
  }, []);

  const confirm = useCallback(async (id: string) => {
    const suggestion = suggestions.find((s) => s.id === id);
    if (!suggestion) return;
    setConfirming(id);
    try {
      await applySuggestion(suggestion);
      setNotice("Rapprochement enregistré");
      requestProposal(
        suggestion.kind === "receipt"
          ? { kind: "receipt", entryId: suggestion.entryId, transactionId: suggestion.transactionId }
          : { kind: "tax_payment", transactionId: suggestion.transactionId, ref: suggestion.ref },
      );
    } catch {
      setNotice("Le rapprochement a échoué, réessaie.");
    } finally {
      setConfirming(null);
    }
  }, [suggestions]);

  return {
    status: data.status, error: data.error, accounts: data.accounts, transactions: data.transactions, entries,
    suggestions, filters, patchFilters, filtered, visible: filtered.slice(0, limit), hasMore: filtered.length > limit,
    showMore: () => setLimit((l) => l + PAGE_SIZE), notice, dismissNotice: () => setNotice(null), confirming, confirm,
  };
}

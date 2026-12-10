import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { addMonths } from "../../../../domain/budget";
import type { ExpenseLinkSuggestion } from "../../../../domain/expenseLinks/expenseLinks.types";
import { confirmExpenseLink, useBudgetView, useExpenseLinkSuggestions } from "../../../../data/budget";
import { useStatementsData } from "../../../donnees/data";
import { monthLabel, resolveMonth } from "../monthParam";
import { useUncategorizedQueue } from "../UncategorizedQueue/useUncategorizedQueue";
import { useNotice } from "./useNotice";

export function useBudgetMonth() {
  const [params, setParams] = useSearchParams();
  const month = resolveMonth(params.get("mois"));
  const view = useBudgetView(month);
  const data = useStatementsData();
  const allSuggestions = useExpenseLinkSuggestions();
  const { notice, show, dismiss } = useNotice();
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  const suggestions = useMemo(() => allSuggestions.filter((s) => s.month === month), [allSuggestions, month]);
  const { queue, offer } = useUncategorizedQueue({ items: view.budget.uncategorized, accounts: data.accounts, transactions: data.transactions, month, onNotice: show });

  const shift = (n: number) => setParams({ mois: addMonths(month, n) });
  const confirm = async (s: ExpenseLinkSuggestion) => {
    setConfirmingId(s.id);
    try {
      await confirmExpenseLink(s);
      show("Rapprochement enregistré");
    } catch {
      show("Impossible d'enregistrer le rapprochement.");
    } finally {
      setConfirmingId(null);
    }
  };

  return {
    month, label: monthLabel(month), view, transactions: data.transactions, suggestions, queue, offer,
    confirmingId, confirm, notice, dismissNotice: dismiss,
    previous: () => shift(-1), next: () => shift(1),
  };
}

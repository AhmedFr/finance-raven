import { useMemo, useState } from "react";
import { categoryUseCounts, activeCategories, ruleDraftFromTransaction, suggestRuleMatch } from "../../../../domain/budget";
import type { UncategorizedItem } from "../../../../domain/budget/budget.types";
import type { Account, Transaction } from "../../../../domain/statements/statements.types";
import { applyRulesToPast, createRuleFromTransaction, setTransactionCategory, useRulesPreview } from "../../../../data/budget";
import { useAppStore } from "../../../../store/appStore";
import { filterQueueItems } from "./filterQueueItems";

interface Args {
  items: UncategorizedItem[];
  accounts: Account[];
  transactions: Transaction[];
  month?: string;
  onNotice: (message: string) => void;
}

export function useUncategorizedQueue({ items: allItems, accounts, transactions, month, onNotice }: Args) {
  const categories = useAppStore((s) => s.budget.categories);
  const [offset, setOffset] = useState(0);
  const [showInflows, setShowInflows] = useState(false);
  const [ruleOn, setRuleOn] = useState(false);
  const [edit, setEdit] = useState<{ id: string; value: string } | null>(null);
  const [offerRuleId, setOfferRuleId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [seenMonth, setSeenMonth] = useState(month);
  if (seenMonth !== month) {
    setSeenMonth(month);
    setOffset(0);
    setRuleOn(false);
    setShowInflows(false);
  }
  const items = useMemo(() => filterQueueItems(allItems, showInflows), [allItems, showInflows]);
  const preview = useRulesPreview(offerRuleId ?? undefined);

  const item = items.length > 0 ? items[offset % items.length] : null;
  const chips = useMemo(() => {
    const counts = categoryUseCounts(transactions);
    return [...activeCategories(categories, "perso")].sort((a, b) => (counts[b.id] ?? 0) - (counts[a.id] ?? 0));
  }, [categories, transactions]);
  const tx = item?.transaction ?? null;
  const match = tx === null ? "" : edit?.id === tx.id ? edit.value : suggestRuleMatch(tx);
  const accountLabel = tx === null ? "" : accounts.find((a) => a.id === tx.accountId)?.label ?? "";

  const run = async (task: () => Promise<void>) => {
    setBusy(true);
    try {
      await task();
    } catch {
      onNotice("Impossible de classer cette transaction.");
    } finally {
      setBusy(false);
    }
  };

  const onPick = (categoryId: string) => {
    if (!tx || busy) return;
    void run(async () => {
      if (ruleOn) {
        const rule = await createRuleFromTransaction(tx.id, { ...ruleDraftFromTransaction(tx, categoryId), match: match.trim() });
        setOfferRuleId(rule.id);
        setRuleOn(false);
        onNotice("Règle créée");
        return;
      }
      await setTransactionCategory(tx.id, categoryId);
      onNotice("Transaction classée");
    });
  };

  const applyOffer = () => {
    if (offerRuleId === null) return;
    void run(async () => {
      const count = await applyRulesToPast(offerRuleId);
      setOfferRuleId(null);
      onNotice(`${count} ${count > 1 ? "transactions classées" : "transaction classée"}`);
    });
  };

  return {
    queue: {
      count: items.length, item, showInflows, hasInflows: allItems.length > items.length || showInflows, accountLabel, chips, ruleOn, match, busy,
      onPick,
      onShowInflowsChange: (on: boolean) => { setShowInflows(on); setOffset(0); },
      onSkip: () => setOffset((o) => o + 1),
      onRuleToggle: setRuleOn,
      onMatchChange: (value: string) => tx && setEdit({ id: tx.id, value }),
    },
    offer: { count: offerRuleId === null ? 0 : preview.patches.length, busy, onApply: applyOffer },
  };
}

import { useMemo, useState } from "react";
import { draftEntryFromTransaction } from "../../../../domain/reconciliation";
import { transferCandidates } from "../../../../domain/statements";
import { requestProposal } from "../../../caisses/proposal";
import { useAppStore } from "../../../../store/appStore";
import { useTransactionBudget } from "./useTransactionBudget";
import { createEntryFromTransaction, useRates, useStatementsData, useStatementsStore } from "../../data";

export function useTransactionSheet(transactionId: string | null, onClose: () => void) {
  const data = useStatementsData();
  const { lookup, ecb } = useRates();
  const sources = useAppStore((s) => s.sources);
  const pairTransfer = useStatementsStore((s) => s.pairTransfer);
  const unpairTransfer = useStatementsStore((s) => s.unpairTransfer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const transaction = data.transactions.find((t) => t.id === transactionId) ?? null;
  const account = data.accounts.find((a) => a.id === transaction?.accountId) ?? null;
  const accountLabel = (id: string) => data.accounts.find((a) => a.id === id)?.label ?? "";

  const candidates = useMemo(
    () => (transaction && !transaction.transferPairId ? transferCandidates(transaction, data.transactions, lookup) : []),
    [transaction, data.transactions, lookup],
  );
  const eligible = !!transaction && account?.scope === "pro" && transaction.amount > 0 && !transaction.transferPairId && !transaction.entryId;
  const draft = useMemo(
    () => (transaction && eligible ? draftEntryFromTransaction({ transaction, sources, rates: ecb }) : null),
    [transaction, eligible, sources, ecb],
  );

  const run = async (action: () => Promise<unknown>, close = true) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      if (close) onClose();
    } catch {
      setError("L'opération a échoué, réessaie.");
    } finally {
      setBusy(false);
    }
  };

  const budget = useTransactionBudget(transaction, run);

  return {
    budget, transaction, accountLabel, candidates: candidates.map((t) => ({ transaction: t, accountLabel: accountLabel(t.accountId) })),
    draft, sources, busy, error,
    unpair: () => transaction?.transferPairId && run(() => unpairTransfer(transaction.transferPairId as string)),
    pair: (otherId: string) => transaction && run(() => pairTransfer(transaction.id, otherId)),
    create: (sourceId: string, label: string) =>
      transaction && draft && run(async () => {
        const entry = await createEntryFromTransaction(transaction.id, { ...draft, label, sourceId });
        requestProposal({ kind: "receipt", entryId: entry.id, transactionId: transaction.id });
      }),
  };
}

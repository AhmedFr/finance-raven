import { useMemo } from "react";
import { pendingProposals } from "../../../domain/caisses";
import { useStatementsData, useRates } from "../../../data/statements";
import { useAppStore } from "../../../store/appStore";
import { pendingRows } from "./pendingRows";
import type { PendingRow } from "./useCaissesModel.types";

export function usePendingRows(): PendingRow[] {
  const caisses = useAppStore((s) => s.caisses);
  const entries = useAppStore((s) => s.entries);
  const data = useStatementsData();
  const { lookup } = useRates();
  return useMemo(() => {
    const requests = pendingProposals({
      caisses,
      entries: entries.map((e) => ({ id: e.id, date: e.date, status: e.status })),
      transactions: data.transactions,
      accounts: data.accounts,
    });
    return pendingRows(requests, entries, data.transactions, lookup);
  }, [caisses, entries, data.transactions, data.accounts, lookup]);
}

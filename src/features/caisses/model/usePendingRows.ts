import { useMemo } from "react";
import { pendingProposals } from "../../../domain/caisses";
import { useStatementsData, useRates } from "../../../data/statements";
import { useLedger } from "../../../hooks/useLedger";
import { useAppStore } from "../../../store/appStore";
import { pendingRows } from "./pendingRows";
import type { PendingRow } from "./useCaissesModel.types";

export function usePendingRows(): PendingRow[] {
  const caisses = useAppStore((s) => s.caisses);
  const entries = useAppStore((s) => s.entries);
  const data = useStatementsData();
  const { lookup } = useRates();
  const { eurOf } = useLedger();
  return useMemo(() => {
    const requests = pendingProposals({
      caisses,
      entries: entries.map((e) => ({ id: e.id, date: e.date, status: e.status })),
      transactions: data.transactions,
      accounts: data.accounts,
    });
    return pendingRows(requests, { entries, transactions: data.transactions, eurOf, lookup });
  }, [caisses, entries, data.transactions, data.accounts, lookup, eurOf]);
}

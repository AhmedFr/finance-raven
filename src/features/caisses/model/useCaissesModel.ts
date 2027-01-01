import { useMemo } from "react";
import { envelopeBalances, envelopeViews, fromCents, reserveEnvelope, reserveStatus, toCents, unallocatedMoney } from "../../../domain/caisses";
import { yearOf } from "../../../domain/dates/dates";
import { keepAside } from "../../../domain/summary/summary";
import { useGoalForecast } from "../../../data/forecast";
import { useRates, useStatementsData } from "../../../data/statements";
import { useLedger } from "../../../hooks/useLedger";
import { useSelectedYear } from "../../../hooks/useSelectedYear";
import { useAppStore } from "../../../store/appStore";
import { usePendingRows } from "./usePendingRows";
import type { CaissesModel } from "./useCaissesModel.types";

export function useCaissesModel(): CaissesModel {
  const caisses = useAppStore((s) => s.caisses);
  const paid = useAppStore((s) => s.paid);
  const ledger = useLedger();
  const { years, today } = useSelectedYear();
  const data = useStatementsData();
  const { lookup } = useRates();
  const pending = usePendingRows();
  const future = useGoalForecast();
  return useMemo(() => {
    const balances = envelopeBalances(caisses.envelopes, caisses.allocations);
    const allocatedTotal = fromCents(Object.values(balances).reduce((sum, v) => sum + toCents(v), 0));
    const money = unallocatedMoney({ accounts: data.accounts, balances: data.balances, transactions: data.transactions, lookup, allocated: allocatedTotal });
    const due = keepAside(ledger, paid, years, yearOf(today)).total;
    const reserveEnv = reserveEnvelope(caisses.envelopes);
    return {
      setUp: caisses.setupAt !== null,
      today,
      views: envelopeViews(caisses.envelopes, caisses.allocations, today, future),
      balances,
      allocatedTotal,
      money,
      due,
      reserve: reserveEnv ? reserveStatus(balances[reserveEnv.id] ?? 0, due, reserveEnv.id) : null,
      reserveLabel: reserveEnv?.label ?? "",
      pending,
    };
  }, [caisses, paid, ledger, years, today, data.accounts, data.balances, data.transactions, lookup, pending, future]);
}

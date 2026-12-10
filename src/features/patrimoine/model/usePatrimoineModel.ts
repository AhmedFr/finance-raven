import { useMemo } from "react";
import { useRates, useStatementsData, useStatementsStore } from "../../../data/statements";
import { yearOf } from "../../../domain/dates/dates";
import { netWorth, netWorthCurve, taxesDueFrom } from "../../../domain/networth";
import { keepAside } from "../../../domain/summary/summary";
import { useLedger } from "../../../hooks/useLedger";
import { useSelectedYear } from "../../../hooks/useSelectedYear";
import { useInstanceStatus } from "../../../instance";
import { useAppStore } from "../../../store/appStore";
import { useDebts } from "./useDebts";
import type { PatrimoineModel } from "./usePatrimoineModel.types";

export function usePatrimoineModel(): PatrimoineModel {
  const assets = useAppStore((s) => s.patrimoine.assets);
  const paid = useAppStore((s) => s.paid);
  const ledger = useLedger();
  const { years, today } = useSelectedYear();
  const data = useStatementsData();
  const { lookup } = useRates();
  const debts = useDebts();
  const offline = useInstanceStatus((s) => s.mode === "instance" && s.sync === "offline");
  const reload = useStatementsStore((s) => s.reload);
  const { accounts, balances, transactions, status } = data;
  return useMemo(() => {
    const base = { accounts, balances, transactions, lookup, asOf: today, assets, debts };
    const taxesDue = taxesDueFrom(keepAside(ledger, paid, years, yearOf(today)));
    return {
      loaded: status === "ready",
      error: status === "error",
      unavailable: offline && status !== "ready",
      retry: () => void reload(),
      today,
      netWorth: netWorth({ ...base, taxesDue }),
      curve: netWorthCurve(base),
      assets,
    };
  }, [accounts, balances, transactions, lookup, today, assets, debts, ledger, paid, years, status, reload, offline]);
}

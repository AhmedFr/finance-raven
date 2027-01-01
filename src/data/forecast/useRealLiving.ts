import { useMemo } from "react";
import { monthOf } from "../../domain/budget/months";
import { figuresTotal, monthFigures } from "../../domain/budget/monthFigures";
import { indexAccounts, isPersonal } from "../../domain/budget/personal";
import { monthIndex, monthIndexOfIso, toIso } from "../../domain/dates/dates";
import type { Transaction } from "../../domain/statements/statements.types";
import { useToday } from "../../hooks/useToday";
import { useEnsureRates } from "../budget/useEnsureRates";
import { useRates } from "../statements/useRates";
import { useStatementsData } from "../statements/useStatementsData";

export function useRealLiving(year: number): Record<number, number> {
  const today = useToday();
  const { accounts, transactions, repositoryKind } = useStatementsData();
  const { lookup } = useRates();
  const from = toIso(year, 1, 1);
  const end = toIso(year, 12, 31);
  useEnsureRates(from, today, repositoryKind === "instance" && from <= today);

  return useMemo(() => {
    const accountsById = indexAccounts(accounts);
    const current = monthIndexOfIso(today);
    const first = monthIndex(year, 1);
    const byMonth = new Map<string, Transaction[]>();
    for (const t of transactions) {
      if (t.date < from || t.date > end || !isPersonal(t, accountsById)) continue;
      const key = monthOf(t.date);
      const list = byMonth.get(key);
      if (list) list.push(t);
      else byMonth.set(key, [t]);
    }
    const living: Record<number, number> = {};
    for (let index = first; index < Math.min(first + 12, current); index += 1) {
      const list = byMonth.get(monthOf(toIso(year, index - first + 1, 1)));
      if (list) living[index] = figuresTotal(monthFigures(list, lookup));
    }
    return living;
  }, [accounts, transactions, lookup, today, year, from, end]);
}

import { useMemo } from "react";
import { deadlinesOfState } from "../../domain/dashboard";
import type { Deadline } from "../../domain/dashboard";
import { useLedger } from "../../hooks/useLedger";
import { useSelectedYear } from "../../hooks/useSelectedYear";
import { useAppStore } from "../../store/appStore";

export function useDeadlines(horizonDays: number): { today: string; deadlines: Deadline[] } {
  const ledger = useLedger();
  const paid = useAppStore((s) => s.paid);
  const sources = useAppStore((s) => s.sources);
  const entries = useAppStore((s) => s.entries);
  const bascule = useAppStore((s) => s.bascule);
  const subscriptions = useAppStore((s) => s.expenses.subscriptions);
  const { years, today } = useSelectedYear();
  return useMemo(
    () => ({
      today,
      deadlines: deadlinesOfState({ ledger, sources, entries, paid, bascule, subscriptions, years, today, horizonDays }),
    }),
    [ledger, paid, sources, entries, bascule, subscriptions, years, today, horizonDays],
  );
}

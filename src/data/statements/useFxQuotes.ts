import { useMemo } from "react";
import { addDaysIso } from "../../domain/dates/dates";
import { latestQuotes } from "../../domain/fx/quotes";
import { FX_LOOKBACK_DAYS } from "../../domain/fx/quotes.constants";
import type { FxQuotes } from "../../domain/fx/quotes.types";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";
import { useEnsureRates } from "../budget/useEnsureRates";
import { useStatementsData } from "./useStatementsData";

export function useFxQuotes(): FxQuotes {
  const today = useToday();
  const { rates, repositoryKind } = useStatementsData();
  const fxToEur = useAppStore((s) => s.profile.fxToEur);
  useEnsureRates(addDaysIso(today, -FX_LOOKBACK_DAYS), today, repositoryKind === "instance");
  return useMemo(() => latestQuotes(rates, fxToEur, today), [rates, fxToEur, today]);
}

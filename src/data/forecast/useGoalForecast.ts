import { useMemo } from "react";
import { futureRun } from "../../domain/caisses/futureRun";
import type { GoalForecast } from "../../domain/caisses/splitRun.types";
import { isRuleEmpty } from "../../domain/caisses/validateSplitRule";
import { endOfMonthIso, monthIndexOfIso } from "../../domain/dates/dates";
import { useToday } from "../../hooks/useToday";
import { useAppStore } from "../../store/appStore";
import { GOAL_HORIZON_YEARS } from "./forecast.constants";
import { useForecast } from "./useForecast";

export function useGoalForecast(): GoalForecast | null {
  const until = monthIndexOfIso(useToday()) + GOAL_HORIZON_YEARS * 12;
  const { forecast } = useForecast(until);
  const caisses = useAppStore((s) => s.caisses);
  return useMemo(() => {
    if (caisses.setupAt === null || isRuleEmpty(caisses.rule)) return null;
    const future = futureRun(forecast, caisses, endOfMonthIso(until));
    return future.run.steps.length > 0 ? future : null;
  }, [forecast, caisses, until]);
}

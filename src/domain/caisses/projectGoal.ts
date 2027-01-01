import type { GoalProjection, GoalProjectionInput } from "./caisses.types";
import { addDaysIso, daysBetween } from "../dates/dates";
import { fromCents, toCents } from "./cents";
import { GOAL_DAYS_PER_MONTH, GOAL_MIN_DAYS, GOAL_WINDOW_DAYS } from "./caisses.constants";

export function projectGoal({ goal, balance, allocations, today }: GoalProjectionInput): GoalProjection {
  const reached = goal !== null && balance >= goal;
  const windowStart = addDaysIso(today, -GOAL_WINDOW_DAYS);
  const recent = allocations.filter((a) => a.origin !== "opening" && a.date > windowStart && a.date <= today);
  if (!recent.length) return { reached, monthlyPace: 0, date: null, basis: null, until: null };
  const earliest = recent.reduce((min, a) => (a.date < min ? a.date : min), recent[0].date);
  const start = earliest > windowStart ? earliest : windowStart;
  const days = Math.max(GOAL_MIN_DAYS, daysBetween(start, today));
  const sum = recent.reduce((s, a) => s + toCents(a.amount), 0);
  const perDay = fromCents(sum) / days;
  const monthlyPace = Math.round(perDay * GOAL_DAYS_PER_MONTH * 100) / 100;
  if (goal === null || reached || perDay <= 0) return { reached, monthlyPace, date: null, basis: null, until: null };
  const date = addDaysIso(today, Math.ceil((goal - balance) / perDay));
  return { reached, monthlyPace, date, basis: "pace", until: null };
}

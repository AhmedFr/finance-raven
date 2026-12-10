import { fromMonthIndex, lastDayOfMonth, monthIndex, toIso } from "../dates/dates";

export const monthOf = (date: string): string => date.slice(0, 7);

const indexOf = (month: string): number => {
  const [y, m] = month.split("-").map(Number);
  return monthIndex(y, m);
};

const keyOf = (index: number): string => {
  const { y, m } = fromMonthIndex(index);
  return `${y}-${String(m).padStart(2, "0")}`;
};

export const addMonths = (month: string, n: number): string => keyOf(indexOf(month) + n);

export const previousMonths = (month: string, n: number): string[] =>
  Array.from({ length: n }, (_, i) => addMonths(month, i - n));

export function monthBounds(month: string): { from: string; to: string } {
  const [y, m] = month.split("-").map(Number);
  return { from: toIso(y, m, 1), to: toIso(y, m, lastDayOfMonth(y, m)) };
}

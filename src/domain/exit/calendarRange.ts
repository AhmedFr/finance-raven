import { yearOf } from "../dates/dates";
import { EXIT_CALENDAR_YEARS } from "./exit.constants";

export function calendarEndYear(firstYear: number, today: string): number {
  return Math.max(firstYear + EXIT_CALENDAR_YEARS - 1, yearOf(today) + 1);
}

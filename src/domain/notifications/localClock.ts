import type { NotificationClock } from "./notifications.types";
import { parseIso } from "../dates/dates";

export function localClock(now: Date, timeZone: string): NotificationClock {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  const hour = get("hour") === "24" ? "00" : get("hour");
  const { y, m, d } = parseIso(date);
  return { date, time: `${hour}:${get("minute")}`, weekday: new Date(Date.UTC(y, m - 1, d)).getUTCDay() || 7 };
}

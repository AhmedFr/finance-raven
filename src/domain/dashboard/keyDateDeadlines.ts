import type { Deadline, DeadlinesInput } from "./dashboard.types";
import { yearOf } from "../dates/dates";

export function keyDateDeadlines(input: DeadlinesInput, windowEnd: string): Deadline[] {
  const out: Deadline[] = [];
  for (const k of input.keyDates) {
    if (k.date === null || k.date < input.today || k.date > windowEnd) continue;
    const isCfe = k.kind === "cfe";
    if (isCfe && input.paid.cfe[String(yearOf(k.date))]) continue;
    out.push({
      id: `${isCfe ? "cfe" : "bascule"}-${k.id}`, kind: isCfe ? "cfe" : "bascule",
      date: k.date, title: k.title, detail: k.detail, amount: null, overdue: false,
    });
  }
  return out;
}

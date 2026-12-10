import type { Deadline, DeadlinesInput } from "./dashboard.types";
import { addDaysIso } from "../dates/dates";
import { irDeadlines } from "./irDeadlines";
import { keyDateDeadlines } from "./keyDateDeadlines";
import { subscriptionDeadlines } from "./subscriptionDeadlines";
import { urssafDeadlines } from "./urssafDeadlines";

const compare = (a: Deadline, b: Deadline) =>
  a.date < b.date ? -1 : a.date > b.date ? 1 : a.title.localeCompare(b.title, "fr");

export function upcomingDeadlines(input: DeadlinesInput): Deadline[] {
  const windowEnd = addDaysIso(input.today, input.horizonDays);
  return [
    ...urssafDeadlines(input, windowEnd),
    ...irDeadlines(input, windowEnd),
    ...keyDateDeadlines(input, windowEnd),
    ...subscriptionDeadlines(input, windowEnd),
  ].sort(compare);
}

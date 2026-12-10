import { addDaysIso } from "../dates/dates";
import type { Subscription, UpcomingChange } from "./expenses.types";
import { activePrice, sortPrices } from "./prices";

const subscriptionChanges = (sub: Subscription, today: string): UpcomingChange[] => {
  const changes: UpcomingChange[] = [];
  for (const price of sortPrices(sub.prices)) {
    if (price.from <= today) continue;
    if (sub.endDate !== null && price.from > sub.endDate) continue;
    changes.push({
      kind: "price",
      subscriptionId: sub.id,
      label: sub.label,
      date: price.from,
      effectiveDate: price.from,
      previous: activePrice(sub, addDaysIso(price.from, -1)),
      next: price,
    });
  }
  if (sub.endDate !== null && sub.endDate >= today) {
    changes.push({
      kind: "cancel",
      subscriptionId: sub.id,
      label: sub.label,
      date: sub.endDate,
      effectiveDate: addDaysIso(sub.endDate, 1),
      previous: activePrice(sub, sub.endDate),
    });
  }
  return changes;
};

const compare = (a: UpcomingChange, b: UpcomingChange) =>
  a.date < b.date ? -1 : a.date > b.date ? 1 : a.label.localeCompare(b.label, "fr");

export const upcomingChanges = (subs: Subscription[], today: string): UpcomingChange[] =>
  subs.flatMap((sub) => subscriptionChanges(sub, today)).sort(compare);

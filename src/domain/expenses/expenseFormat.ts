import { formatDay, formatMoney } from "../format/format";
import type { SubscriptionPrice, UpcomingChange } from "./expenses.types";

export const formatPrice = (price: SubscriptionPrice): string =>
  `${formatMoney(price.amount, price.currency)} ${price.period === "annuel" ? "/ an" : "/ mois"}`;

export const describeChange = (change: UpcomingChange): string => {
  if (change.kind === "cancel") return `${change.label} : fin le ${formatDay(change.date)}`;
  const next = formatPrice(change.next);
  if (change.previous) return `${change.label} : ${formatPrice(change.previous)} vers ${next} le ${formatDay(change.date)}`;
  return `${change.label} : début à ${next} le ${formatDay(change.date)}`;
};

import type { Subscription } from "../../domain/expenses/expenses.types";

export const isEnded = (sub: Subscription, today: string): boolean => sub.endDate !== null && sub.endDate < today;

export function sortSubscriptions(subs: Subscription[], today: string): Subscription[] {
  return [...subs].sort((a, b) => {
    const ended = Number(isEnded(a, today)) - Number(isEnded(b, today));
    return ended !== 0 ? ended : a.label.localeCompare(b.label, "fr");
  });
}

import type { Subscription } from "./expenses.types";

export const priceChangeAfterEnd = (sub: Pick<Subscription, "endDate">, from: string): boolean => sub.endDate !== null && from > sub.endDate;

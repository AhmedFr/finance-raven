import type { SubscriptionPrice } from "../../../domain/expenses/expenses.types";

export interface PriceHistoryProps {
  prices: SubscriptionPrice[];
  today: string;
  onRemove: (priceId: string) => void;
}

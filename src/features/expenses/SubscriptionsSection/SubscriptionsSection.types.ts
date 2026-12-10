import type { FxToEur, Subscription } from "../../../domain/expenses/expenses.types";

export interface SubscriptionsSectionProps {
  subscriptions: Subscription[];
  today: string;
  fx: FxToEur;
  paidIds?: ReadonlySet<string>;
}

import type { FxToEur, Subscription } from "../../../domain/expenses/expenses.types";

export interface SubscriptionCalendarProps {
  subscriptions: Subscription[];
  today: string;
  fx: FxToEur;
  paidIds?: ReadonlySet<string>;
  onSelectSubscription: (id: string) => void;
}

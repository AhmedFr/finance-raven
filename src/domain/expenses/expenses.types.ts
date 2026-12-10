import type { Currency, Profile } from "../model.types";

export type ExpenseScope = "pro" | "perso";
export type ScopeFilter = ExpenseScope | "tout";
export type PricePeriod = "mensuel" | "annuel";
export type FxToEur = Profile["fxToEur"];

export interface Purchase {
  id: string;
  date: string;
  label: string;
  amount: number;
  currency: Currency;
  scope: ExpenseScope;
  categoryId: string;
  notes: string;
}

export interface SubscriptionPrice {
  id: string;
  from: string;
  amount: number;
  currency: Currency;
  period: PricePeriod;
  planLabel: string | null;
}

export interface Subscription {
  id: string;
  label: string;
  scope: ExpenseScope;
  categoryId: string;
  prices: SubscriptionPrice[];
  endDate: string | null;
}

export interface ExpensesData {
  purchases: Purchase[];
  subscriptions: Subscription[];
}

export interface ExpenseCategory {
  id: string;
  label: string;
}

interface ChangeBase {
  subscriptionId: string;
  label: string;
  date: string;
  effectiveDate: string;
  previous: SubscriptionPrice | null;
}

export interface PriceChange extends ChangeBase {
  kind: "price";
  next: SubscriptionPrice;
}

export interface CancelChange extends ChangeBase {
  kind: "cancel";
}

export type UpcomingChange = PriceChange | CancelChange;

export interface NextChangeKpi {
  change: UpcomingChange;
  monthlyAfter: number;
}

export interface ExpensesKpis {
  spentThisMonth: number;
  monthlyNow: number;
  next: NextChangeKpi | null;
}

export interface ProExpensesYear {
  year: number;
  purchases: number;
  subscriptions: number;
  total: number;
}

export interface ProExpensesLine extends ProExpensesYear {
  projected: boolean;
}

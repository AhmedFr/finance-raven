import type { StoreApi } from "zustand";
import { newId } from "../lib/newId";
import type { AppActions, AppStore } from "./appStore.types";
import { sortPrices } from "../domain/expenses/prices";
import { priceChangeAfterEnd } from "../domain/expenses/priceChangeRule";
import { withEndDate, withPriceChanged, withPriceRemoved } from "./expenseOps";

type Set = StoreApi<AppStore>["setState"];
type ExpenseKeys =
  | "addPurchase" | "updatePurchase" | "removePurchase"
  | "addSubscription" | "updateSubscription" | "removeSubscription"
  | "changeSubscriptionPrice" | "removeSubscriptionPrice" | "cancelSubscription";

type Subs = AppStore["expenses"]["subscriptions"];

export function createExpenseActions(set: Set): Pick<AppActions, ExpenseKeys> {
  const patch = (fn: (e: AppStore["expenses"]) => AppStore["expenses"]) => set((s) => ({ expenses: fn(s.expenses) }));
  const mapSub = (id: string, fn: (sub: Subs[number]) => Subs[number]) =>
    patch((e) => ({ ...e, subscriptions: e.subscriptions.map((x) => (x.id === id ? fn(x) : x)) }));
  return {
    addPurchase: (input) => {
      const purchase = { ...input, id: newId() };
      patch((e) => ({ ...e, purchases: [...e.purchases, purchase] }));
      return purchase;
    },
    updatePurchase: (id, change) =>
      patch((e) => ({ ...e, purchases: e.purchases.map((p) => (p.id === id ? { ...p, ...change } : p)) })),
    removePurchase: (id) => patch((e) => ({ ...e, purchases: e.purchases.filter((p) => p.id !== id) })),
    addSubscription: (input) => {
      const subscription = { ...input, id: newId(), prices: sortPrices(input.prices.map((p) => ({ ...p, id: newId() }))) };
      if (subscription.prices.length > 0) patch((e) => ({ ...e, subscriptions: [...e.subscriptions, subscription] }));
      return subscription;
    },
    updateSubscription: (id, change) => mapSub(id, (x) => ({ ...x, ...change })),
    removeSubscription: (id) => patch((e) => ({ ...e, subscriptions: e.subscriptions.filter((x) => x.id !== id) })),
    changeSubscriptionPrice: (id, price) => {
      let applied = false;
      set((s) => {
        const sub = s.expenses.subscriptions.find((x) => x.id === id);
        if (!sub || priceChangeAfterEnd(sub, price.from)) return s;
        applied = true;
        return { expenses: { ...s.expenses, subscriptions: s.expenses.subscriptions.map((x) => (x.id === id ? withPriceChanged(x, { ...price, id: newId() }) : x)) } };
      });
      return applied;
    },
    removeSubscriptionPrice: (id, priceId) => mapSub(id, (x) => withPriceRemoved(x, priceId)),
    cancelSubscription: (id, endDate) => mapSub(id, (x) => withEndDate(x, endDate)),
  };
}

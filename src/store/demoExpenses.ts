import type { ExpensesData, Purchase, Subscription } from "../domain/expenses/expenses.types";
import { endOfMonthIso, fromMonthIndex, monthIndex, parseIso, toIso } from "../domain/dates/dates";

export function buildDemoExpenses(today: string): ExpensesData {
  const { y, m, d } = parseIso(today);
  const prev = fromMonthIndex(monthIndex(y, m) - 1);
  const next = fromMonthIndex(monthIndex(y, m) + 1);
  const thisMonth = (day: number) => toIso(y, m, Math.min(day, d));
  const lastMonth = (day: number) => toIso(prev.y, prev.m, day);
  const purchase = (
    id: string, date: string, label: string, amount: number, scope: Purchase["scope"], categoryId: string,
  ): Purchase => ({ id: `demo-purchase-${id}`, date, label, amount, currency: "EUR", scope, categoryId, notes: "" });
  const purchases = [
    purchase("laptop", lastMonth(12), "Ordinateur portable", 1290, "pro", "materiel"),
    purchase("screen", lastMonth(20), "Écran 27 pouces", 349, "pro", "materiel"),
    purchase("course", thisMonth(3), "Formation en ligne", 189, "pro", "formation"),
    purchase("headset", thisMonth(1), "Casque audio", 79.9, "pro", "materiel"),
    purchase("shoes", lastMonth(8), "Chaussures de course", 120, "perso", "loisirs"),
    purchase("dinner", thisMonth(2), "Dîner entre amis", 64.5, "perso", "loisirs"),
  ];
  const sub = (
    id: string, label: string, scope: Subscription["scope"], categoryId: string, prices: Subscription["prices"],
    endDate: string | null = null,
  ): Subscription => ({ id: `demo-sub-${id}`, label, scope, categoryId, prices, endDate });
  const price = (id: string, from: string, amount: number, period: "mensuel" | "annuel", planLabel: string | null) => ({
    id: `demo-price-${id}`, from, amount, currency: "EUR" as const, period, planLabel,
  });
  const subscriptions = [
    sub("cloud", "Stockage cloud", "pro", "logiciels-services", [
      price("cloud-1", toIso(y - 1, m, 1), 10, "mensuel", "200 Go"),
      price("cloud-2", toIso(next.y, next.m, 1), 20, "mensuel", "2 To"),
    ]),
    sub("design", "Suite logicielle de design", "pro", "logiciels-services", [
      price("design-1", toIso(y - 1, m, 1), 240, "annuel", "Annuel"),
    ]),
    sub("phone", "Forfait mobile", "perso", "telephone-internet", [
      price("phone-1", toIso(y - 1, 1, 1), 12.99, "mensuel", null),
    ]),
    sub("stream", "Streaming vidéo", "perso", "loisirs", [
      price("stream-1", toIso(y - 1, 6, 1), 13.49, "mensuel", "Standard"),
    ], endOfMonthIso(monthIndex(next.y, next.m))),
  ];
  return { purchases, subscriptions };
}

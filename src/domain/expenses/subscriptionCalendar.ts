import type { Currency } from "../model.types";
import { parseIso } from "../dates/dates";
import type { FxToEur, PricePeriod, Subscription } from "./expenses.types";
import { activePrice, sortPrices } from "./prices";
import { amountToEur } from "./toEur";

export interface BillingEvent {
  subscription: Subscription;
  date: string;
  amount: number;
  currency: Currency;
  amountEur: number;
  period: PricePeriod;
  paid: boolean;
}

export interface CalendarDayCell {
  iso: string | null;
  day: number | null;
  isToday: boolean;
  events: BillingEvent[];
  totalEur: number;
}

export interface MonthCalendar {
  year: number;
  month: number;
  cells: CalendarDayCell[];
  events: BillingEvent[];
  monthTotalEur: number;
}

export interface UpcomingRenewal {
  event: BillingEvent;
  daysUntil: number;
}

const pad2 = (n: number) => String(n).padStart(2, "0");

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function billingAnchor(sub: Subscription): { day: number; startMonth: number; startDate: string } | null {
  const sorted = sortPrices(sub.prices);
  if (sorted.length === 0) return null;
  const parsed = parseIso(sorted[0].from);
  return { day: parsed.d, startMonth: parsed.m, startDate: sorted[0].from };
}

function eventForSubscriptionInMonth(
  sub: Subscription,
  year: number,
  month: number,
  fx: FxToEur,
  paidIds?: ReadonlySet<string>,
  todayMonthKey?: string,
): BillingEvent | null {
  const anchor = billingAnchor(sub);
  if (!anchor) return null;
  const maxDay = daysInMonth(year, month);
  const billingDay = Math.min(anchor.day, maxDay);
  const date = `${year}-${pad2(month)}-${pad2(billingDay)}`;
  const price = activePrice(sub, date);
  if (!price) return null;
  if (price.period === "annuel" && month !== anchor.startMonth) return null;
  const monthKey = `${year}-${pad2(month)}`;
  const paid = todayMonthKey === monthKey && (paidIds?.has(sub.id) ?? false);
  return {
    subscription: sub,
    date,
    amount: price.amount,
    currency: price.currency,
    amountEur: amountToEur(price.amount, price.currency, fx),
    period: price.period,
    paid,
  };
}

export function buildMonthCalendar(
  subscriptions: Subscription[],
  year: number,
  month: number,
  today: string,
  fx: FxToEur,
  paidIds?: ReadonlySet<string>,
): MonthCalendar {
  const todayMonthKey = today.slice(0, 7);
  const events: BillingEvent[] = [];
  for (const sub of subscriptions) {
    const ev = eventForSubscriptionInMonth(sub, year, month, fx, paidIds, todayMonthKey);
    if (ev) events.push(ev);
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || b.amountEur - a.amountEur || a.subscription.label.localeCompare(b.subscription.label));

  const byDate = new Map<string, BillingEvent[]>();
  for (const ev of events) {
    const list = byDate.get(ev.date) ?? [];
    list.push(ev);
    byDate.set(ev.date, list);
  }

  const totalDays = daysInMonth(year, month);
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const leadingEmpty = (firstDow + 6) % 7;
  const cells: CalendarDayCell[] = [];

  for (let i = 0; i < leadingEmpty; i += 1) {
    cells.push({ iso: null, day: null, isToday: false, events: [], totalEur: 0 });
  }
  for (let d = 1; d <= totalDays; d += 1) {
    const iso = `${year}-${pad2(month)}-${pad2(d)}`;
    const dayEvents = byDate.get(iso) ?? [];
    const totalEur = dayEvents.reduce((sum, ev) => sum + ev.amountEur, 0);
    cells.push({ iso, day: d, isToday: iso === today, events: dayEvents, totalEur });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ iso: null, day: null, isToday: false, events: [], totalEur: 0 });
  }

  const monthTotalEur = events.reduce((sum, ev) => sum + ev.amountEur, 0);
  return { year, month, cells, events, monthTotalEur };
}

function diffDays(fromIso: string, toIso: string): number {
  const a = parseIso(fromIso);
  const b = parseIso(toIso);
  const msA = Date.UTC(a.y, a.m - 1, a.d);
  const msB = Date.UTC(b.y, b.m - 1, b.d);
  return Math.round((msB - msA) / 86_400_000);
}

export function nextRenewals(
  subscriptions: Subscription[],
  today: string,
  fx: FxToEur,
  paidIds?: ReadonlySet<string>,
  limit = 6,
): UpcomingRenewal[] {
  const start = parseIso(today);
  const todayMonthKey = today.slice(0, 7);
  const results: UpcomingRenewal[] = [];

  for (const sub of subscriptions) {
    for (let offset = 0; offset < 13; offset += 1) {
      const monthIndex = start.m - 1 + offset;
      const y = start.y + Math.floor(monthIndex / 12);
      const m = (monthIndex % 12) + 1;
      const ev = eventForSubscriptionInMonth(sub, y, m, fx, paidIds, todayMonthKey);
      if (ev && ev.date >= today) {
        results.push({ event: ev, daysUntil: diffDays(today, ev.date) });
        break;
      }
    }
  }

  results.sort((a, b) => a.daysUntil - b.daysUntil || b.event.amountEur - a.event.amountEur);
  return results.slice(0, limit);
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

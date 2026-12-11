import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import { useMemo, useState } from "react";
import { BrandLogo } from "../../../components/BrandLogo";
import { Pill } from "../../../components/Pill";
import { parseIso } from "../../../domain/dates/dates";
import { buildMonthCalendar, nextRenewals, shiftMonth } from "../../../domain/expenses";
import { formatDay, formatEur } from "../../../domain/format/format";
import { EXPENSES_FR } from "../../../i18n/expenses";
import { cx } from "../../../lib/cx";
import { countdownLabel, MONTHS_LONG, WEEKDAYS } from "./SubscriptionCalendar.constants";
import type { SubscriptionCalendarProps } from "./SubscriptionCalendar.types";
import styles from "./SubscriptionCalendar.module.css";

function defaultSelectedDate(events: { date: string }[], today: string): string | null {
  if (events.length === 0) return null;
  return events.find((ev) => ev.date >= today)?.date ?? events[0].date;
}

export function SubscriptionCalendar({ subscriptions, today, fx, paidIds, onSelectSubscription }: SubscriptionCalendarProps) {
  const initial = parseIso(today);
  const [cursor, setCursor] = useState({ year: initial.y, month: initial.m });
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  const calendar = useMemo(
    () => buildMonthCalendar(subscriptions, cursor.year, cursor.month, today, fx, paidIds),
    [subscriptions, cursor.year, cursor.month, today, fx, paidIds],
  );

  const upcoming = useMemo(
    () => nextRenewals(subscriptions, today, fx, paidIds, 5),
    [subscriptions, today, fx, paidIds],
  );

  const activeDate = pickedDate && calendar.events.some((ev) => ev.date === pickedDate)
    ? pickedDate
    : defaultSelectedDate(calendar.events, today);
  const selectedEvents = activeDate ? calendar.events.filter((ev) => ev.date === activeDate) : [];
  const selectedTotal = selectedEvents.reduce((sum, ev) => sum + ev.amountEur, 0);

  const move = (delta: number) => {
    setCursor((prev) => shiftMonth(prev.year, prev.month, delta));
    setPickedDate(null);
  };

  return (
    <div className={styles.wrap} data-testid="subscription-calendar">
      <div className={styles.header}>
        <div className={styles.nav}>
          <button type="button" className={styles.navBtn} aria-label="Mois précédent" onClick={() => move(-1)}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span className={styles.monthTitle} data-testid="calendar-month-title">
            {MONTHS_LONG[cursor.month - 1]} {cursor.year}
          </span>
          <button type="button" className={styles.navBtn} aria-label="Mois suivant" onClick={() => move(1)}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
        <div className={styles.monthMeta}>
          <span className={styles.monthTotal} data-testid="calendar-month-total">{formatEur(calendar.monthTotalEur)}</span>
          <span className={styles.monthCount}>
            {calendar.events.length === 0
              ? "Aucun prélèvement"
              : calendar.events.length === 1
                ? "1 prélèvement ce mois"
                : `${calendar.events.length} prélèvements ce mois`}
          </span>
        </div>
      </div>

      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day} className={styles.weekday}>{day}</span>)}
      </div>

      <div className={styles.grid} role="grid" aria-label={`Calendrier ${MONTHS_LONG[cursor.month - 1]} ${cursor.year}`}>
        {calendar.cells.map((cell, idx) => {
          if (cell.iso === null || cell.day === null) {
            return <div key={`empty-${idx}`} className={styles.emptyCell} aria-hidden="true" />;
          }
          const hasEvents = cell.events.length > 0;
          const selected = activeDate === cell.iso;
          const visible = cell.events.slice(0, 2);
          const extra = cell.events.length - visible.length;
          return (
            <button
              key={cell.iso}
              type="button"
              className={cx(styles.cell, hasEvents && styles.cellWithEvents, selected && styles.cellSelected)}
              disabled={!hasEvents}
              aria-pressed={selected}
              aria-label={
                hasEvents
                  ? `${formatDay(cell.iso)} : ${cell.events.length} prélèvement${cell.events.length > 1 ? "s" : ""}, ${formatEur(cell.totalEur)}`
                  : formatDay(cell.iso)
              }
              onClick={() => setPickedDate(cell.iso)}
            >
              <span className={cx(styles.dayNum, cell.isToday && styles.dayToday)}>{cell.day}</span>
              {hasEvents && (
                <>
                  <span className={styles.logos}>
                    {visible.map((ev) => <BrandLogo key={ev.subscription.id} label={ev.subscription.label} size="xs" />)}
                    {extra > 0 && <span className={styles.more}>+{extra}</span>}
                  </span>
                  <span className={styles.cellAmount}>{formatEur(cell.totalEur)}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      {calendar.events.length === 0 && <p className={styles.emptyMonth}>Aucun abonnement prévu sur ce mois.</p>}

      {activeDate && selectedEvents.length > 0 && (
        <div className={styles.dayDetail} data-testid="calendar-day-detail">
          <div className={styles.detailHead}>
            <h3 className={styles.detailTitle}>Prélèvements du {formatDay(activeDate)}</h3>
            <span className={styles.detailTotal}>{formatEur(selectedTotal)}</span>
          </div>
          <ul className={styles.eventList}>
            {selectedEvents.map((ev) => (
              <li key={ev.subscription.id} className={styles.eventItem}>
                <BrandLogo label={ev.subscription.label} size="sm" />
                <div className={styles.eventInfo}>
                  <span className={styles.eventName}>{ev.subscription.label}</span>
                  <span className={styles.eventSub}>
                    <Pill tone={ev.subscription.scope === "pro" ? "good" : "neutral"}>{EXPENSES_FR.scopes[ev.subscription.scope]}</Pill>
                    {ev.period === "annuel" && <Pill>Annuel</Pill>}
                    {ev.paid && <Pill tone="good">{EXPENSES_FR.paidThisMonth}</Pill>}
                  </span>
                </div>
                <span className={styles.eventAmount}>{formatEur(ev.amountEur)}</span>
                <button
                  type="button"
                  className={styles.editBtn}
                  aria-label={`Modifier ${ev.subscription.label}`}
                  onClick={() => onSelectSubscription(ev.subscription.id)}
                >
                  <Pencil size={15} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {upcoming.length > 0 && (
        <div className={styles.upcoming} data-testid="upcoming-renewals">
          <h3 className={styles.upcomingTitle}>Prochains prélèvements</h3>
          <ul className={styles.upcomingList}>
            {upcoming.map(({ event, daysUntil }) => (
              <li key={`${event.subscription.id}-${event.date}`} className={styles.upcomingItem}>
                <BrandLogo label={event.subscription.label} size="sm" />
                <div className={styles.eventInfo}>
                  <span className={styles.eventName}>{event.subscription.label}</span>
                  <span className={styles.upcomingDate}>{formatDay(event.date)} · {countdownLabel(daysUntil)}</span>
                </div>
                <span className={styles.eventAmount}>{formatEur(event.amountEur)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

import { CalendarDays, List, Repeat } from "lucide-react";
import { useState } from "react";
import type { SubscriptionsSectionProps } from "./SubscriptionsSection.types";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { cx } from "../../../lib/cx";
import { useAppStore } from "../../../store/appStore";
import { CancelSheet } from "../CancelSheet";
import { PriceChangeSheet } from "../PriceChangeSheet";
import { SubscriptionCalendar } from "../SubscriptionCalendar";
import { SubscriptionRow } from "../SubscriptionRow";
import { SubscriptionSheet } from "../SubscriptionSheet";
import { sortSubscriptions } from "../subscriptionSort";
import { useSubscriptionSheet } from "../useSubscriptionSheet";
import { SUBSCRIPTIONS_FR as T } from "./SubscriptionsSection.constants";
import styles from "./SubscriptionsSection.module.css";

type ViewMode = "list" | "calendar";

export function SubscriptionsSection({ subscriptions, today, fx, paidIds }: SubscriptionsSectionProps) {
  const removeSubscription = useAppStore((s) => s.removeSubscription);
  const sheet = useSubscriptionSheet();
  const [view, setView] = useState<ViewMode>("list");
  const { state } = sheet;
  const target = state.mode === "edit" || state.mode === "price" || state.mode === "cancel"
    ? subscriptions.find((s) => s.id === state.id) ?? null
    : null;
  const sorted = sortSubscriptions(subscriptions, today);

  const viewToggle = sorted.length > 0 ? (
    <div className={styles.viewSwitch} role="tablist" aria-label="Affichage des abonnements" data-testid="subs-view-toggle">
      <button
        type="button"
        role="tab"
        aria-selected={view === "list"}
        className={cx(styles.viewBtn, view === "list" && styles.viewActive)}
        onClick={() => setView("list")}
      >
        <List size={14} aria-hidden="true" />
        Liste
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "calendar"}
        className={cx(styles.viewBtn, view === "calendar" && styles.viewActive)}
        onClick={() => setView("calendar")}
      >
        <CalendarDays size={14} aria-hidden="true" />
        Calendrier
      </button>
    </div>
  ) : undefined;

  return (
    <Card icon={Repeat} title={T.title} action={viewToggle}>
      {sorted.length === 0 && <p className={styles.empty}>{T.empty}</p>}
      {sorted.length > 0 && view === "list" && (
        <ul className={styles.list} aria-label={T.listLabel}>
          {sorted.map((s) => (
            <SubscriptionRow
              key={s.id}
              subscription={s}
              today={today}
              paid={paidIds?.has(s.id) ?? false}
              confirmingDelete={sheet.confirmingId === s.id}
              onEdit={() => sheet.openEdit(s.id)}
              onChangePrice={() => sheet.openPrice(s.id)}
              onCancelSubscription={() => sheet.openCancel(s.id)}
              onCancelDelete={sheet.cancelDelete}
              onDelete={() => sheet.requestDelete(s.id, () => removeSubscription(s.id))}
            />
          ))}
        </ul>
      )}
      {sorted.length > 0 && view === "calendar" && (
        <SubscriptionCalendar
          subscriptions={sorted}
          today={today}
          fx={fx}
          paidIds={paidIds}
          onSelectSubscription={sheet.openEdit}
        />
      )}
      <Button className={styles.add} onClick={sheet.openNew}>{T.add}</Button>
      <SubscriptionSheet
        open={state.mode === "new" || state.mode === "edit"}
        subscription={state.mode === "edit" ? target : null}
        today={today}
        onClose={sheet.close}
      />
      <PriceChangeSheet subscription={state.mode === "price" ? target : null} today={today} onClose={sheet.close} />
      <CancelSheet subscription={state.mode === "cancel" ? target : null} today={today} onClose={sheet.close} />
    </Card>
  );
}

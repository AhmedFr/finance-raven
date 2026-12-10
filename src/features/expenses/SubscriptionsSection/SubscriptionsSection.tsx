import { Repeat } from "lucide-react";
import type { SubscriptionsSectionProps } from "./SubscriptionsSection.types";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { useAppStore } from "../../../store/appStore";
import { CancelSheet } from "../CancelSheet";
import { PriceChangeSheet } from "../PriceChangeSheet";
import { SubscriptionRow } from "../SubscriptionRow";
import { SubscriptionSheet } from "../SubscriptionSheet";
import { sortSubscriptions } from "../subscriptionSort";
import { useSubscriptionSheet } from "../useSubscriptionSheet";
import { SUBSCRIPTIONS_FR as T } from "./SubscriptionsSection.constants";
import styles from "./SubscriptionsSection.module.css";

export function SubscriptionsSection({ subscriptions, today, paidIds }: SubscriptionsSectionProps) {
  const removeSubscription = useAppStore((s) => s.removeSubscription);
  const sheet = useSubscriptionSheet();
  const { state } = sheet;
  const target = state.mode === "edit" || state.mode === "price" || state.mode === "cancel"
    ? subscriptions.find((s) => s.id === state.id) ?? null
    : null;
  const sorted = sortSubscriptions(subscriptions, today);

  return (
    <Card icon={Repeat} title={T.title}>
      {sorted.length === 0 && <p className={styles.empty}>{T.empty}</p>}
      {sorted.length > 0 && (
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

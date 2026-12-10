import type { SubscriptionFormValues } from "../SubscriptionForm";
import type { SubscriptionSheetProps } from "./SubscriptionSheet.types";
import { Drawer } from "../../../components/Drawer";
import { useAppStore } from "../../../store/appStore";
import { SubscriptionForm } from "../SubscriptionForm";

export function SubscriptionSheet({ open, subscription, today, onClose }: SubscriptionSheetProps) {
  const addSubscription = useAppStore((s) => s.addSubscription);
  const updateSubscription = useAppStore((s) => s.updateSubscription);
  const removeSubscriptionPrice = useAppStore((s) => s.removeSubscriptionPrice);

  const submit = ({ price, ...base }: SubscriptionFormValues) => {
    if (subscription) updateSubscription(subscription.id, base);
    else if (price) addSubscription({ ...base, endDate: null, prices: [price] });
    onClose();
  };

  return (
    <Drawer open={open} title={subscription ? "Modifier l'abonnement" : "Nouvel abonnement"} onClose={onClose}>
      {open && (
        <SubscriptionForm
          key={subscription?.id ?? "new"}
          initial={subscription}
          today={today}
          onSubmit={submit}
          onCancel={onClose}
          onRemovePrice={(priceId) => subscription && removeSubscriptionPrice(subscription.id, priceId)}
        />
      )}
    </Drawer>
  );
}

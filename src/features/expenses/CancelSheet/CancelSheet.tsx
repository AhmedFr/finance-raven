import type { CancelSheetProps } from "./CancelSheet.types";
import { Drawer } from "../../../components/Drawer";
import { useAppStore } from "../../../store/appStore";
import { CancelForm } from "../CancelForm";

export function CancelSheet({ subscription, today, onClose }: CancelSheetProps) {
  const cancelSubscription = useAppStore((s) => s.cancelSubscription);
  const apply = (endDate: string | null) => {
    if (subscription) cancelSubscription(subscription.id, endDate);
    onClose();
  };
  return (
    <Drawer open={subscription !== null} title="Résilier l'abonnement" onClose={onClose}>
      {subscription && (
        <CancelForm key={subscription.id} subscription={subscription} today={today} onCancel={onClose} onSubmit={apply} onResume={() => apply(null)} />
      )}
    </Drawer>
  );
}

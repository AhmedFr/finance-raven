import type { PriceChangeSheetProps } from "./PriceChangeSheet.types";
import { Drawer } from "../../../components/Drawer";
import { useAppStore } from "../../../store/appStore";
import { PriceChangeForm } from "../PriceChangeForm";

export function PriceChangeSheet({ subscription, today, onClose }: PriceChangeSheetProps) {
  const changeSubscriptionPrice = useAppStore((s) => s.changeSubscriptionPrice);
  return (
    <Drawer open={subscription !== null} title="Changer de formule" onClose={onClose}>
      {subscription && (
        <PriceChangeForm
          key={subscription.id}
          subscription={subscription}
          today={today}
          onCancel={onClose}
          onSubmit={(price) => { if (changeSubscriptionPrice(subscription.id, price)) onClose(); }}
        />
      )}
    </Drawer>
  );
}

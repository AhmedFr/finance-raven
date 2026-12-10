import type { PurchaseSheetProps } from "./PurchaseSheet.types";
import { Drawer } from "../../../components/Drawer";
import { useAppStore } from "../../../store/appStore";
import { PurchaseForm } from "../PurchaseForm";

export function PurchaseSheet({ state, defaultDate, onClose }: PurchaseSheetProps) {
  const purchases = useAppStore((s) => s.expenses.purchases);
  const addPurchase = useAppStore((s) => s.addPurchase);
  const updatePurchase = useAppStore((s) => s.updatePurchase);
  const removePurchase = useAppStore((s) => s.removePurchase);
  const editing = state.mode === "edit" ? purchases.find((p) => p.id === state.id) ?? null : null;

  return (
    <Drawer open={state.mode !== "closed"} title={editing ? "Modifier l'achat" : "Nouvel achat"} onClose={onClose}>
      {state.mode !== "closed" && (
        <PurchaseForm
          key={editing?.id ?? "new"}
          initial={editing}
          defaultDate={defaultDate}
          onSubmit={(input) => {
            if (editing) updatePurchase(editing.id, input);
            else addPurchase(input);
            onClose();
          }}
          onCancel={onClose}
          onDelete={editing ? () => { removePurchase(editing.id); onClose(); } : undefined}
        />
      )}
    </Drawer>
  );
}

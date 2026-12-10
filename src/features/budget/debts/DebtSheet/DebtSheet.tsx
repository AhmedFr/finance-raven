import { Drawer } from "../../../../components/Drawer";
import { useAppStore } from "../../../../store/appStore";
import { DebtForm } from "../DebtForm";
import type { DebtSheetProps } from "./DebtSheet.types";

export function DebtSheet({ state, today, onClose }: DebtSheetProps) {
  const debts = useAppStore((s) => s.budget.debts);
  const addDebt = useAppStore((s) => s.addDebt);
  const updateDebt = useAppStore((s) => s.updateDebt);
  const removeDebt = useAppStore((s) => s.removeDebt);
  const editing = state.mode === "edit" ? debts.find((d) => d.id === state.id) ?? null : null;
  return (
    <Drawer open={state.mode !== "closed"} title="Dette" onClose={onClose}>
      {state.mode !== "closed" && (
        <DebtForm
          key={editing?.id ?? "new"} initial={editing} defaultDate={today}
          onSubmit={(input) => { if (editing) updateDebt(editing.id, input); else addDebt(input); onClose(); }}
          onCancel={onClose}
          onDelete={editing ? () => { removeDebt(editing.id); onClose(); } : undefined}
        />
      )}
    </Drawer>
  );
}

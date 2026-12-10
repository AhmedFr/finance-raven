import { useState } from "react";
import { Drawer } from "../../../../components/Drawer";
import { useStatementsData, useStatementsStore } from "../../data";
import { AccountForm } from "../AccountForm";
import type { AccountSheetProps } from "./AccountSheet.types";

export function AccountSheet({ state, onClose }: AccountSheetProps) {
  const { accounts } = useStatementsData();
  const saveAccount = useStatementsStore((s) => s.saveAccount);
  const removeAccount = useStatementsStore((s) => s.removeAccount);
  const [error, setError] = useState<string | null>(null);
  const editing = state.mode === "edit" ? accounts.find((a) => a.id === state.id) ?? null : null;

  const close = () => { setError(null); onClose(); };
  const save = async (account: Parameters<typeof saveAccount>[0]) => {
    try { await saveAccount(account); close(); } catch { setError("L'enregistrement a échoué, réessaie."); }
  };
  const remove = async () => {
    if (!editing) return;
    try {
      if (await removeAccount(editing.id)) close();
      else setError("Ce compte contient des transactions, il ne peut pas être supprimé.");
    } catch { setError("La suppression a échoué, réessaie."); }
  };

  return (
    <Drawer open={state.mode !== "closed"} title={editing ? "Modifier le compte" : "Nouveau compte"} onClose={close}>
      {state.mode !== "closed" && (
        <AccountForm key={editing?.id ?? "new"} initial={editing} error={error} onSubmit={save} onCancel={close} onDelete={editing ? remove : undefined} />
      )}
    </Drawer>
  );
}

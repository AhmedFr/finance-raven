import { useState } from "react";

export type SheetState = { mode: "closed" } | { mode: "new" } | { mode: "edit"; id: string };

export function useActivitySheet() {
  const [state, setState] = useState<SheetState>({ mode: "closed" });
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  return {
    state,
    confirmingId,
    openNew: () => setState({ mode: "new" }),
    openEdit: (id: string) => setState({ mode: "edit", id }),
    close: () => setState({ mode: "closed" }),
    cancelDelete: () => setConfirmingId(null),
    requestDelete: (id: string, confirm: () => void) => {
      if (confirmingId !== id) { setConfirmingId(id); return; }
      setConfirmingId(null);
      confirm();
    },
  };
}

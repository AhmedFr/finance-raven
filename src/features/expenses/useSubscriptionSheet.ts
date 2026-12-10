import { useState } from "react";

export type SubscriptionSheetState =
  | { mode: "closed" }
  | { mode: "new" }
  | { mode: "edit"; id: string }
  | { mode: "price"; id: string }
  | { mode: "cancel"; id: string };

export function useSubscriptionSheet() {
  const [state, setState] = useState<SubscriptionSheetState>({ mode: "closed" });
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  return {
    state,
    confirmingId,
    openNew: () => setState({ mode: "new" }),
    openEdit: (id: string) => setState({ mode: "edit", id }),
    openPrice: (id: string) => setState({ mode: "price", id }),
    openCancel: (id: string) => setState({ mode: "cancel", id }),
    close: () => setState({ mode: "closed" }),
    cancelDelete: () => setConfirmingId(null),
    requestDelete: (id: string, confirm: () => void) => {
      if (confirmingId !== id) { setConfirmingId(id); return; }
      setConfirmingId(null);
      confirm();
    },
  };
}

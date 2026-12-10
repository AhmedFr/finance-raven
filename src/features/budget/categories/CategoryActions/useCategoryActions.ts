import { useState } from "react";
import type { CategoryUsage } from "../../../../domain/budget/budget.types";

export type PendingAction = "merge" | "delete" | null;

export const isUnused = (u: CategoryUsage) => u.purchases + u.subscriptions + u.rules + u.transactions === 0;

export function useCategoryActions(onMerge: (toId: string) => void, onDelete: () => void) {
  const [target, setTarget] = useState("");
  const [pending, setPending] = useState<PendingAction>(null);
  const chooseTarget = (id: string) => { setPending(null); setTarget(id); };
  const requestMerge = () => {
    if (!target) return;
    if (pending === "merge") onMerge(target);
    else setPending("merge");
  };
  const requestDelete = () => {
    if (pending === "delete") onDelete();
    else setPending("delete");
  };
  return { target, pending, chooseTarget, requestMerge, requestDelete };
}

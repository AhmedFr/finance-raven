import type { ExpenseLinkKind, ExpenseRefParts } from "./expenseLinks.types";

export const expenseRef = (kind: ExpenseLinkKind, id: string): string => `${kind}:${id}`;

export function parseExpenseRef(ref: string): ExpenseRefParts | null {
  const cut = ref.indexOf(":");
  if (cut <= 0) return null;
  const kind = ref.slice(0, cut);
  const targetId = ref.slice(cut + 1);
  if ((kind !== "purchase" && kind !== "subscription") || targetId === "") return null;
  return { kind, targetId };
}

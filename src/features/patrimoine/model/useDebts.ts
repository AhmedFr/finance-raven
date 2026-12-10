import type { NetWorthDebt } from "../../../domain/networth";
import { useAppStore } from "../../../store/appStore";

export function useDebts(): NetWorthDebt[] {
  return useAppStore((s) => s.budget.debts);
}

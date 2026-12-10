import { useEffect } from "react";
import { useStatementsStore } from "../statements/statementsStore";

export function useEnsureRates(from: string | null, to: string | null, enabled: boolean): void {
  const ensureRates = useStatementsStore((s) => s.ensureRates);
  useEffect(() => {
    if (!enabled || !from || !to) return;
    ensureRates(from, to).catch(() => undefined);
  }, [enabled, from, to, ensureRates]);
}

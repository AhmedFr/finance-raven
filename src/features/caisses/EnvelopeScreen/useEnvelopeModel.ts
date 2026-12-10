import { useMemo } from "react";
import { envelopeViews } from "../../../domain/caisses";
import { useToday } from "../../../hooks/useToday";
import { useAppStore } from "../../../store/appStore";

export function useEnvelopeModel(id: string | undefined) {
  const caisses = useAppStore((s) => s.caisses);
  const today = useToday();
  return useMemo(() => {
    const view = envelopeViews(caisses.envelopes, caisses.allocations, today).find((v) => v.envelope.id === id) ?? null;
    const allocations = caisses.allocations
      .filter((a) => a.envelopeId === id)
      .sort((a, b) => b.date.localeCompare(a.date));
    return { view, allocations, today };
  }, [caisses, id, today]);
}

import { useMemo } from "react";
import { ecbLookup, profileLookup, withFallback } from "../../domain/fx/rateLookup";
import type { RateLookup } from "../../domain/fx/rates.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "./statementsStore";

export function useRates(): { lookup: RateLookup; ecb: RateLookup | null } {
  const rates = useStatementsStore((s) => s.rates);
  const fxToEur = useAppStore((s) => s.profile.fxToEur);
  return useMemo(() => {
    const ecb = rates.length > 0 ? ecbLookup(rates) : null;
    return { lookup: withFallback(ecb, profileLookup(fxToEur)), ecb };
  }, [rates, fxToEur]);
}

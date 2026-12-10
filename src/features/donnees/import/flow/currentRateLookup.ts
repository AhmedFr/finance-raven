import { ecbLookup, profileLookup, withFallback } from "../../../../domain/fx/rateLookup";
import type { RateLookup } from "../../../../domain/fx/rates.types";
import { useAppStore } from "../../../../store/appStore";
import { useStatementsStore } from "../../data";

export function currentRateLookup(): RateLookup {
  const { rates } = useStatementsStore.getState();
  const ecb = rates.length > 0 ? ecbLookup(rates) : null;
  return withFallback(ecb, profileLookup(useAppStore.getState().profile.fxToEur));
}

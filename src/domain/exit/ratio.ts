import type { CapRule } from "./exit.types";

export function ratioOf(caTotal: number, caServices: number, cap: CapRule): number {
  const global = cap.globalCap > 0 ? caTotal / cap.globalCap : 0;
  if (cap.servicesCap === null || cap.servicesCap <= 0) return global;
  return Math.max(global, caServices / cap.servicesCap);
}

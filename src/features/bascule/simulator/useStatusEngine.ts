import { useEffect, useState } from "react";
import { loadStatusEngine } from "../../../domain/statuses/loadStatusEngine";
import type { StatusEngine } from "../../../domain/statuses/statuses.types";

export function useStatusEngine(): StatusEngine | null {
  const [engine, setEngine] = useState<StatusEngine | null>(null);
  useEffect(() => {
    let cancelled = false;
    loadStatusEngine().then((loaded) => { if (!cancelled) setEngine(loaded); }, () => undefined);
    return () => { cancelled = true; };
  }, []);
  return engine;
}

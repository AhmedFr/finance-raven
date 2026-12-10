import { useEffect, useState } from "react";
import { resolveStepIndex } from "./tourStepId";
import type { TourStep } from "./tour.types";

interface Seen {
  id: string | null;
  layout: string;
}

export function useTourIndex(active: boolean, steps: TourStep[], index: number, setIndex: (index: number) => void): number {
  const layout = steps.map((s) => s.id).join();
  const [seen, setSeen] = useState<Seen>({ id: null, layout });
  const switched = active && seen.id !== null && seen.layout !== layout;
  const current = switched ? resolveStepIndex(steps, seen.id, index) : Math.min(index, steps.length - 1);
  const currentId = active ? steps[current].id : null;
  const synced = !switched || index === current;
  if (synced && (currentId !== seen.id || layout !== seen.layout)) setSeen({ id: currentId, layout });
  useEffect(() => {
    if (active && current !== index) setIndex(current);
  }, [active, current, index, setIndex]);
  return current;
}

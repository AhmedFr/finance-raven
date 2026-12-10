import { TOUR_STEPS } from "./tour.constants";
import type { TourStep } from "./tour.types";

export function resolveStepIndex(steps: TourStep[], id: string | null, fallback: number): number {
  if (steps.length === 0) return 0;
  if (!id) return Math.min(Math.max(fallback, 0), steps.length - 1);
  const direct = steps.findIndex((s) => s.id === id);
  if (direct >= 0) return direct;
  const order = TOUR_STEPS.findIndex((s) => s.id === id);
  for (let i = order - 1; i >= 0; i -= 1) {
    const found = steps.findIndex((s) => s.id === TOUR_STEPS[i].id);
    if (found >= 0) return found;
  }
  return 0;
}

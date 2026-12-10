import { DEFAULT_GUIDE, GUIDE_STEP_IDS, TOUR_STATUSES, defaultGuide } from "../domain/guide";
import type { GuideData, GuideStepId, TourStatus } from "../domain/guide";

const unique = <T>(items: T[]): T[] => [...new Set(items)];

export function fillGuide(partial: unknown): GuideData {
  const base = defaultGuide();
  if (typeof partial !== "object" || partial === null) return base;
  const given = partial as Record<keyof GuideData, unknown>;
  const skipped = Array.isArray(given.skippedSteps) ? given.skippedSteps : [];
  const intros = Array.isArray(given.hiddenIntros) ? given.hiddenIntros : [];
  return {
    skippedSteps: unique(skipped.filter((id): id is GuideStepId => GUIDE_STEP_IDS.includes(id as GuideStepId))),
    checklistHidden: typeof given.checklistHidden === "boolean" ? given.checklistHidden : DEFAULT_GUIDE.checklistHidden,
    tour: TOUR_STATUSES.includes(given.tour as TourStatus) ? (given.tour as TourStatus) : DEFAULT_GUIDE.tour,
    hiddenIntros: unique(intros.filter((id): id is string => typeof id === "string")),
  };
}

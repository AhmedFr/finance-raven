import type { GuideData, GuideStepId, TourStatus } from "./guide.types";

export const GUIDE_STEP_IDS: readonly GuideStepId[] = ["start", "accounts", "caisses", "budget", "subscriptions", "notifications"];

export const TOUR_STATUSES: readonly TourStatus[] = ["unseen", "later", "done"];

export const DEFAULT_GUIDE: GuideData = { skippedSteps: [], checklistHidden: false, tour: "unseen", hiddenIntros: [] };

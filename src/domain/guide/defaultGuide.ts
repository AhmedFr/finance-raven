import { DEFAULT_GUIDE } from "./guide.constants";
import type { GuideData } from "./guide.types";

export function defaultGuide(): GuideData {
  return { ...DEFAULT_GUIDE, skippedSteps: [], hiddenIntros: [] };
}

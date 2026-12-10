import { DESKTOP_NAV_QUERY } from "../../../app/navigation";
import { useMediaQuery } from "../../../hooks/useMediaQuery";
import { TOUR_STEPS } from "./tour.constants";
import type { TourStep } from "./tour.types";

export interface TourLayoutSteps {
  desktop: boolean;
  steps: TourStep[];
}

export function useTourSteps(): TourLayoutSteps {
  const desktop = useMediaQuery(DESKTOP_NAV_QUERY);
  const layout = desktop ? "desktop" : "mobile";
  return { desktop, steps: TOUR_STEPS.filter((s) => !s.only || s.only === layout) };
}

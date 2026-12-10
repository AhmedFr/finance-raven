import { DIALOG_GAP, VIEWPORT_MARGIN } from "./tour.constants";
import type { TourPlacementInput, TourPoint } from "./tour.types";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, Math.max(min, max)));

export function placeDialog({ anchor, dialog, viewport, desktop }: TourPlacementInput): TourPoint {
  const maxLeft = viewport.width - dialog.width - VIEWPORT_MARGIN;
  const maxTop = viewport.height - dialog.height - VIEWPORT_MARGIN;
  if (!anchor) {
    return { top: clamp((viewport.height - dialog.height) / 2, VIEWPORT_MARGIN, maxTop), left: clamp((viewport.width - dialog.width) / 2, VIEWPORT_MARGIN, maxLeft) };
  }
  if (desktop) {
    return { top: clamp(anchor.top, VIEWPORT_MARGIN, maxTop), left: clamp(anchor.left + anchor.width + DIALOG_GAP, VIEWPORT_MARGIN, maxLeft) };
  }
  const lowerHalf = anchor.top + anchor.height / 2 > viewport.height / 2;
  const top = lowerHalf ? anchor.top - DIALOG_GAP - dialog.height : anchor.top + anchor.height + DIALOG_GAP;
  const centred = anchor.left + anchor.width / 2 - dialog.width / 2;
  return { top: clamp(top, VIEWPORT_MARGIN, maxTop), left: clamp(centred, VIEWPORT_MARGIN, maxLeft) };
}

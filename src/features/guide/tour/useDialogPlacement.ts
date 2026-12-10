import { useLayoutEffect, useState, type RefObject } from "react";
import { placeDialog } from "./tourPosition";
import type { TourPoint, TourRect } from "./tour.types";

export function useDialogPlacement(dialogRef: RefObject<HTMLElement | null>, anchor: TourRect | null, desktop: boolean, stepKey: string): TourPoint | null {
  const [point, setPoint] = useState<TourPoint | null>(null);
  useLayoutEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const next = placeDialog({
      anchor, desktop,
      dialog: { width: el.offsetWidth, height: el.offsetHeight },
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
    setPoint((prev) => (prev && prev.top === next.top && prev.left === next.left ? prev : next));
  }, [dialogRef, anchor, desktop, stepKey]);
  return point;
}

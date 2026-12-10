import { useEffect, useRef } from "react";
import { TourDialog } from "../TourDialog";
import { TourSpotlight } from "../TourSpotlight";
import { restoreFocus } from "../tourFocus";
import { useTourStore } from "../tourStore";
import { useDialogPlacement } from "../useDialogPlacement";
import { useTourAnchor } from "../useTourAnchor";
import { useSidebarSnapshot } from "../useSidebarSnapshot";
import { useTourIndex } from "../useTourIndex";
import { useTourKeys } from "../useTourKeys";
import { useTourSteps } from "../useTourSteps";

export function TourHost() {
  const { active, index, setIndex, stop } = useTourStore();
  const { desktop, steps } = useTourSteps();
  const dialogRef = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLElement | null>(null);
  const current = useTourIndex(active, steps, index, setIndex);
  const step = steps[current];
  useSidebarSnapshot(active, desktop);
  const { rect, settled } = useTourAnchor(active, desktop ? step.desktop : step.mobile, desktop, step.id);
  const point = useDialogPlacement(dialogRef, rect, desktop, `${step.id}-${active}`);
  const last = current === steps.length - 1;
  const advance = () => (last ? stop() : setIndex(current + 1));
  const prev = () => setIndex(Math.max(0, current - 1));
  useTourKeys(active, dialogRef, { next: advance, prev, stop });

  useEffect(() => {
    if (!active) return;
    origin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => restoreFocus(origin.current);
  }, [active]);

  useEffect(() => {
    if (active && settled) dialogRef.current?.focus();
  }, [active, settled, step.id]);

  if (!active) return null;
  return (
    <>
      <TourSpotlight rect={settled ? rect : null} />
      <TourDialog
        ref={dialogRef} title={step.title} body={step.body} index={current} total={steps.length}
        onPrev={prev} onNext={advance} onClose={stop}
        style={point && settled ? { top: point.top, left: point.left } : { top: 0, left: 0, visibility: "hidden" }}
      />
    </>
  );
}

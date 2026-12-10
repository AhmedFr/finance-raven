import { useEffect, useState } from "react";
import { useNavSheet, useSidebarPrefs } from "../../../app/navigation";
import { MEASURE_SETTLE_MS } from "./tour.constants";
import type { TourAnchor, TourRect } from "./tour.types";

function prepare(anchor: TourAnchor | null, desktop: boolean) {
  if (desktop) {
    const prefs = useSidebarPrefs.getState();
    if (prefs.collapsed) prefs.setCollapsed(false);
    if (!anchor) return;
    if (anchor.group && prefs.closedGroups.includes(anchor.group)) prefs.toggleGroup(anchor.group);
    return;
  }
  useNavSheet.getState().setOpen(Boolean(anchor?.sheet));
}

function measure(anchor: TourAnchor | null): TourRect | null {
  const el = anchor ? document.querySelector<HTMLElement>(anchor.selector) : null;
  if (!el) return null;
  el.scrollIntoView?.({ block: "nearest" });
  const { top, left, width, height } = el.getBoundingClientRect();
  return { top, left, width, height };
}

export function useTourAnchor(active: boolean, anchor: TourAnchor | null, desktop: boolean, stepKey: string) {
  const [rect, setRect] = useState<TourRect | null>(null);
  const [settledKey, setSettledKey] = useState<string | null>(null);
  useEffect(() => {
    if (!active) return;
    prepare(anchor, desktop);
    const update = () => setRect(measure(anchor));
    const frame = requestAnimationFrame(() => {
      update();
      setSettledKey(stepKey);
    });
    const settle = setTimeout(update, MEASURE_SETTLE_MS);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [active, anchor, desktop, stepKey]);
  useEffect(() => {
    if (!active) return;
    return () => {
      if (!desktop) useNavSheet.getState().setOpen(false);
    };
  }, [active, desktop]);
  return { rect: active && anchor ? rect : null, settled: settledKey === stepKey };
}

import { useEffect, useRef, type RefObject } from "react";
import { isTypingTarget } from "./tourKeyTarget";
import { trapTarget } from "./tourFocus";

export interface TourKeyActions {
  next: () => void;
  prev: () => void;
  stop: () => void;
}

export function useTourKeys(active: boolean, dialogRef: RefObject<HTMLElement | null>, actions: TourKeyActions) {
  const actionsRef = useRef(actions);
  useEffect(() => { actionsRef.current = actions; });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const { next, prev, stop } = actionsRef.current;
      if (e.key === "Tab") {
        const target = dialogRef.current ? trapTarget(dialogRef.current, document.activeElement, e.shiftKey) : null;
        if (!target) return;
        target.focus();
      } else if (e.key === "Escape") stop();
      else if (e.key === "ArrowRight" && !isTypingTarget(e.target)) next();
      else if (e.key === "ArrowLeft" && !isTypingTarget(e.target)) prev();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [active, dialogRef]);
}

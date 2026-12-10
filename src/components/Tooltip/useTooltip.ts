import { useCallback, useEffect, useRef, useState } from "react";
import { TOOLTIP_GAP_PX, TOOLTIP_HOVER_DELAY_MS } from "./Tooltip.constants";
import type { TooltipPosition } from "./Tooltip.types";

export function useTooltip(disabled: boolean) {
  const anchor = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | null>(null);
  const [position, setPosition] = useState<TooltipPosition | null>(null);
  const [wasDisabled, setWasDisabled] = useState(disabled);
  if (wasDisabled !== disabled) {
    setWasDisabled(disabled);
    if (disabled) setPosition(null);
  }

  const clear = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const show = useCallback(() => {
    const rect = anchor.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({ left: rect.right + TOOLTIP_GAP_PX, top: rect.top + rect.height / 2 });
  }, []);

  const hide = useCallback(() => {
    clear();
    setPosition(null);
  }, [clear]);

  const showSoon = useCallback(() => {
    clear();
    timer.current = window.setTimeout(show, TOOLTIP_HOVER_DELAY_MS);
  }, [clear, show]);

  const open = position !== null;
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, hide]);

  useEffect(() => clear, [clear]);

  return { anchor, position, show, showSoon, hide };
}

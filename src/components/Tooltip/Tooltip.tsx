import { createPortal } from "react-dom";
import type { TooltipProps } from "./Tooltip.types";
import { useTooltip } from "./useTooltip";
import styles from "./Tooltip.module.css";

export function Tooltip({ label, disabled, children }: TooltipProps) {
  const { anchor, position, show, showSoon, hide } = useTooltip(Boolean(disabled));
  const handlers = disabled ? {} : { onMouseEnter: showSoon, onMouseLeave: hide, onFocus: show, onBlur: hide };
  return (
    <span ref={anchor} className={styles.anchor} {...handlers}>
      {children}
      {!disabled && position && createPortal(
        <span role="tooltip" className={styles.tooltip} style={{ left: position.left, top: position.top }}>{label}</span>,
        document.body,
      )}
    </span>
  );
}

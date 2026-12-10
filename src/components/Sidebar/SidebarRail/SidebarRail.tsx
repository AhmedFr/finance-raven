import type { SidebarRailProps } from "./SidebarRail.types";
import styles from "./SidebarRail.module.css";

export function SidebarRail({ collapsed, controls, onToggle }: SidebarRailProps) {
  return (
    <button
      type="button"
      className={styles.rail}
      tabIndex={-1}
      aria-label={collapsed ? "Déplier la navigation" : "Replier la navigation"}
      aria-expanded={!collapsed}
      aria-controls={controls}
      onClick={onToggle}
    />
  );
}

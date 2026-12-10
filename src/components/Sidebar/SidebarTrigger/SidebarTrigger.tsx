import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Tooltip } from "../../Tooltip";
import type { SidebarTriggerProps } from "./SidebarTrigger.types";
import styles from "./SidebarTrigger.module.css";

export function SidebarTrigger({ collapsed, controls, onToggle }: SidebarTriggerProps) {
  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;
  const label = collapsed ? "Déplier la navigation" : "Replier la navigation";
  return (
    <Tooltip label={label} disabled={!collapsed}>
      <button type="button" className={styles.trigger} aria-label={label} aria-expanded={!collapsed} aria-controls={controls} onClick={onToggle}>
        <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}

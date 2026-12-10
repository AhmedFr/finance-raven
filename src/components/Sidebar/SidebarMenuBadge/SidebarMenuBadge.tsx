import { cx } from "../../../lib/cx";
import type { SidebarMenuBadgeProps } from "./SidebarMenuBadge.types";
import styles from "./SidebarMenuBadge.module.css";

export function SidebarMenuBadge({ id, count, description, tone, collapsed }: SidebarMenuBadgeProps) {
  return (
    <span id={id} className={cx(collapsed ? styles.dot : styles.badge, tone === "crit" && styles.crit)} data-tone={tone}>
      {!collapsed && <span aria-hidden="true">{count}</span>}
      <span className="visually-hidden">{description}</span>
    </span>
  );
}

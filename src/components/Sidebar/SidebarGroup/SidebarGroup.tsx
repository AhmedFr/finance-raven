import { ChevronDown } from "lucide-react";
import { isGroupOpen, useSidebarPrefs } from "../../../app/navigation";
import { cx } from "../../../lib/cx";
import { SidebarMenuItem } from "../SidebarMenuItem";
import type { SidebarGroupProps } from "./SidebarGroup.types";
import styles from "./SidebarGroup.module.css";

export function SidebarGroup({ section, active, badges, collapsed }: SidebarGroupProps) {
  const closedGroups = useSidebarPrefs((s) => s.closedGroups);
  const toggleGroup = useSidebarPrefs((s) => s.toggleGroup);
  const current = active.area === section.id;
  const open = collapsed || isGroupOpen(section.id, closedGroups, active.area);
  const labelId = `sidebar-group-label-${section.id}`;
  const listId = `sidebar-group-list-${section.id}`;
  return (
    <div className={styles.group} data-tour={`nav-group-${section.id}`} data-active={current || undefined}>
      {!collapsed && (
        <button
          type="button"
          id={labelId}
          className={styles.label}
          aria-expanded={open}
          aria-controls={listId}
          aria-disabled={current || undefined}
          onClick={() => !current && toggleGroup(section.id)}
        >
          <span>{section.label}</span>
          {!current && <ChevronDown size={14} aria-hidden="true" className={cx(styles.chevron, !open && styles.closed)} />}
        </button>
      )}
      {open && (
        <ul id={listId} className={styles.list} aria-labelledby={collapsed ? undefined : labelId} aria-label={collapsed ? section.label : undefined}>
          {section.items.map((item) => (
            <SidebarMenuItem key={item.id} item={item} active={active} badges={badges} collapsed={collapsed} />
          ))}
        </ul>
      )}
    </div>
  );
}

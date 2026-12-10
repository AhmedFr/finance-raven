import { ChevronRight } from "lucide-react";
import { NAV_BADGES, formatBadge, isItemOpen, useSidebarPrefs } from "../../../app/navigation";
import { cx } from "../../../lib/cx";
import { SidebarMenuBadge } from "../SidebarMenuBadge";
import { SidebarMenuButton } from "../SidebarMenuButton";
import { SidebarMenuSub } from "../SidebarMenuSub";
import { isItemCurrent, isItemTrail } from "../sidebar.utils";
import type { SidebarMenuItemProps } from "./SidebarMenuItem.types";
import styles from "./SidebarMenuItem.module.css";

export function SidebarMenuItem({ item, active, badges, collapsed }: SidebarMenuItemProps) {
  const openItems = useSidebarPrefs((s) => s.openItems);
  const toggleItem = useSidebarPrefs((s) => s.toggleItem);
  const hasChildren = !collapsed && Boolean(item.children?.length);
  const isActive = active.item?.id === item.id;
  const open = hasChildren && isItemOpen(item, openItems, active.item);
  const count = item.badge ? badges[item.badge] : 0;
  const shown = formatBadge(count);
  const meta = item.badge ? NAV_BADGES[item.badge] : null;
  const badgeId = `sidebar-badge-${item.id}`;
  const subId = `sidebar-sub-${item.id}`;
  const reserve = hasChildren ? 2 : shown && !collapsed ? 1 : 0;
  return (
    <li className={styles.item}>
      <SidebarMenuButton
        to={item.to}
        label={item.label}
        icon={item.icon}
        collapsed={collapsed}
        current={isItemCurrent(item, active)}
        trail={isItemTrail(item, active)}
        describedBy={shown ? badgeId : undefined}
        reserve={reserve}
      />
      {(shown || hasChildren) && (
        <span className={styles.trailing}>
          {shown && meta && <SidebarMenuBadge id={badgeId} count={shown} description={meta.label(count)} tone={meta.tone} collapsed={collapsed} />}
          {hasChildren && (
            <button
              type="button"
              className={cx(styles.toggle, open && styles.open)}
              aria-label={`Sous-pages de ${item.label}`}
              aria-expanded={open}
              aria-controls={subId}
              aria-disabled={isActive || undefined}
              onClick={() => !isActive && toggleItem(item.id)}
            >
              <ChevronRight size={14} aria-hidden="true" className={styles.chevron} />
            </button>
          )}
        </span>
      )}
      {open && <SidebarMenuSub item={item} id={subId} currentTo={isActive ? active.page?.to ?? null : null} />}
    </li>
  );
}

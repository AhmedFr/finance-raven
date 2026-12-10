import { Link } from "react-router";
import { cx } from "../../../lib/cx";
import { Tooltip } from "../../Tooltip";
import type { SidebarMenuButtonProps } from "./SidebarMenuButton.types";
import styles from "./SidebarMenuButton.module.css";

export function SidebarMenuButton({ label, icon: Icon, to, onClick, current, trail, collapsed, size = "item", describedBy, reserve = 0, dataTour }: SidebarMenuButtonProps) {
  const className = cx(styles.button, size === "sub" && styles.sub, current && styles.current, trail && styles.trail, collapsed && styles.collapsed, reserve === 1 && styles.reserve1, reserve === 2 && styles.reserve2);
  const content = (
    <>
      {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" className={styles.icon} />}
      <span className={collapsed ? "visually-hidden" : styles.label}>{label}</span>
    </>
  );
  return (
    <Tooltip label={label} disabled={!collapsed}>
      {to ? (
        <Link to={to} className={className} aria-current={current ? "page" : undefined} aria-describedby={describedBy} data-active-trail={trail || undefined} data-tour={dataTour}>
          {content}
        </Link>
      ) : (
        <button type="button" className={className} onClick={onClick} data-tour={dataTour}>{content}</button>
      )}
    </Tooltip>
  );
}

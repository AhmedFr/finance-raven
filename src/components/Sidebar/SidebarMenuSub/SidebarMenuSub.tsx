import { SidebarMenuButton } from "../SidebarMenuButton";
import type { SidebarMenuSubProps } from "./SidebarMenuSub.types";
import styles from "./SidebarMenuSub.module.css";

export function SidebarMenuSub({ item, id, currentTo }: SidebarMenuSubProps) {
  return (
    <ul id={id} className={styles.sub} aria-label={item.label}>
      {(item.children ?? []).map((child) => (
        <li key={child.to}>
          <SidebarMenuButton to={child.to} label={child.label} size="sub" current={child.to === currentTo} />
        </li>
      ))}
    </ul>
  );
}

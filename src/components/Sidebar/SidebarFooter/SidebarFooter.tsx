import { BookOpen } from "lucide-react";
import { NAV_FOOTER, useGuideRequest } from "../../../app/navigation";
import { SidebarAccount } from "../SidebarAccount";
import { SidebarMenuButton } from "../SidebarMenuButton";
import { SidebarMenuItem } from "../SidebarMenuItem";
import type { SidebarFooterProps } from "./SidebarFooter.types";
import styles from "./SidebarFooter.module.css";

export function SidebarFooter({ active, badges, collapsed }: SidebarFooterProps) {
  return (
    <footer className={styles.footer}>
      <ul className={styles.list}>
        {NAV_FOOTER.map((item) => (
          <SidebarMenuItem key={item.id} item={item} active={active} badges={badges} collapsed={collapsed} />
        ))}
        <li>
          <SidebarMenuButton label="Guide" icon={BookOpen} collapsed={collapsed} dataTour="nav-guide" onClick={() => useGuideRequest.getState().request()} />
        </li>
      </ul>
      <SidebarAccount collapsed={collapsed} />
    </footer>
  );
}

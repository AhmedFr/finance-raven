import { NAV_SECTIONS, useActiveNav } from "../../app/navigation";
import { SIDEBAR_CONTENT_ID } from "./Sidebar.constants";
import type { SidebarProps } from "./Sidebar.types";
import { SidebarFooter } from "./SidebarFooter";
import { SidebarGroup } from "./SidebarGroup";
import { SidebarHeader } from "./SidebarHeader";
import { SidebarRail } from "./SidebarRail";
import { useSidebarRoot } from "./useSidebarRoot";
import styles from "./Sidebar.module.css";

export function Sidebar({ badges }: SidebarProps) {
  const active = useActiveNav();
  const { collapsed, toggleCollapsed } = useSidebarRoot();
  const toggle = { collapsed, controls: SIDEBAR_CONTENT_ID, onToggle: toggleCollapsed };
  return (
    <nav className={styles.sidebar} aria-label="Navigation principale" data-collapsed={collapsed} data-tour="sidebar">
      <SidebarHeader {...toggle} />
      <div id={SIDEBAR_CONTENT_ID} className={styles.content}>
        {NAV_SECTIONS.map((section) => (
          <SidebarGroup key={section.id} section={section} active={active} badges={badges} collapsed={collapsed} />
        ))}
      </div>
      <SidebarFooter active={active} badges={badges} collapsed={collapsed} />
      <SidebarRail {...toggle} />
    </nav>
  );
}

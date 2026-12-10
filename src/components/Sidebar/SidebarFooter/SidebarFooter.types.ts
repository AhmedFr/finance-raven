import type { ActiveNav, NavBadges } from "../../../app/navigation";

export interface SidebarFooterProps {
  active: ActiveNav;
  badges: NavBadges;
  collapsed: boolean;
}

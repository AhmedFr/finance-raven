import type { ActiveNav, NavBadges, NavItem } from "../../../app/navigation";

export interface SidebarMenuItemProps {
  item: NavItem;
  active: ActiveNav;
  badges: NavBadges;
  collapsed: boolean;
}

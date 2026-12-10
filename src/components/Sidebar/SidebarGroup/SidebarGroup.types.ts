import type { ActiveNav, NavBadges, NavSection } from "../../../app/navigation";

export interface SidebarGroupProps {
  section: NavSection;
  active: ActiveNav;
  badges: NavBadges;
  collapsed: boolean;
}

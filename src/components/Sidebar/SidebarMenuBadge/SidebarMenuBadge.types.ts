import type { NavBadgeTone } from "../../../app/navigation";

export interface SidebarMenuBadgeProps {
  id: string;
  count: string;
  description: string;
  tone: NavBadgeTone;
  collapsed: boolean;
}

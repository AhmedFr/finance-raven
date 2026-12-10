import type { NavItem } from "../../../app/navigation";

export interface SidebarMenuSubProps {
  item: NavItem;
  id: string;
  currentTo: string | null;
}

import type { LucideIcon } from "lucide-react";

export interface SidebarMenuButtonProps {
  label: string;
  icon?: LucideIcon;
  to?: string;
  onClick?: () => void;
  current?: boolean;
  trail?: boolean;
  collapsed?: boolean;
  size?: "item" | "sub";
  describedBy?: string;
  reserve?: 0 | 1 | 2;
  dataTour?: string;
}

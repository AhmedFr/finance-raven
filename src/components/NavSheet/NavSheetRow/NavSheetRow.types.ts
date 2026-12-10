import type { LucideIcon } from "lucide-react";
import type { NavBadgeId } from "../../../app/navigation";

export interface NavSheetRowProps {
  id: string;
  to?: string;
  label: string;
  current: boolean;
  icon?: LucideIcon;
  badge?: { id: NavBadgeId; count: number };
  child?: boolean;
  onNavigate: () => void;
  action?: boolean;
}

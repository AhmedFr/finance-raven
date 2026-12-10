import type { NavBadges } from "../../app/navigation";

export interface NavSheetProps {
  open: boolean;
  onClose: () => void;
  badges: NavBadges;
}

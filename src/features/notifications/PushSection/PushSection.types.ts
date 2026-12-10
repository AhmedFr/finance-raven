import type { ServerCapabilities } from "../../../instance/api/notificationsContract";
import type { PrefsChange, PrefsSectionProps } from "../NotificationsSettings/sectionProps.types";

export interface PushSectionProps extends PrefsSectionProps {
  server: ServerCapabilities;
  onCommit: (change: PrefsChange) => void;
}

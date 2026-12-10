import type { ServerCapabilities } from "../../../instance/api/notificationsContract";
import type { PrefsSectionProps } from "../NotificationsSettings/sectionProps.types";

export interface PushSectionProps extends PrefsSectionProps {
  server: ServerCapabilities;
}

import type { ServerCapabilities } from "../../../instance/api/notificationsContract";
import type { PrefsSectionProps } from "../NotificationsSettings/sectionProps.types";

export interface EmailSectionProps extends PrefsSectionProps {
  server: ServerCapabilities;
}

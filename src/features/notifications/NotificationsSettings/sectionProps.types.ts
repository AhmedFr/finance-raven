import type { NotificationPrefs } from "../../../domain/notifications/notifications.types";

export type PrefsChange = Partial<NotificationPrefs> | ((current: NotificationPrefs) => Partial<NotificationPrefs>);

export interface PrefsSectionProps {
  prefs: NotificationPrefs;
  onChange: (change: PrefsChange) => void;
}

import type { NotificationPrefs } from "../../../domain/notifications/notifications.types";
import type { PrefsChange } from "./sectionProps.types";
import type { NotificationSettingsResponse, SendResult, SentNotification } from "../../../instance/api/notificationsContract";

export type LoadStatus = "loading" | "error" | "ready";

export interface SettingsData {
  server: NotificationSettingsResponse["server"];
  saved: NotificationPrefs;
  draft: NotificationPrefs;
}

export interface NotificationSettingsModel {
  status: LoadStatus;
  data: SettingsData | null;
  history: SentNotification[];
  testResult: SendResult | null;
  busy: "idle" | "saving" | "testing";
  error: string | null;
  toast: string | null;
  dirty: boolean;
  patch: (change: PrefsChange) => void;
  commit: (change: PrefsChange) => void;
  retry: () => void;
  save: () => void;
  sendTest: () => void;
  closeToast: () => void;
}

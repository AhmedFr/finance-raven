import type { NotificationPrefs } from "../../domain/notifications/notifications.types";
import {
  NOTIFICATIONS_API_PATHS as PATHS,
  historyResponseSchema,
  notificationSettingsResponseSchema,
  sendResultSchema,
  subscriptionCreatedSchema,
  subscriptionListSchema,
  type NotificationSettingsResponse,
  type PushSubscriptionInfo,
  type PushSubscriptionRequest,
  type SendResult,
  type SentNotification,
} from "./notificationsContract";
import type { Requester } from "./request";

export function createNotificationsApi(request: Requester) {
  return {
    getNotificationSettings: (): Promise<NotificationSettingsResponse> => request("GET", PATHS.settings, { schema: notificationSettingsResponseSchema }),
    saveNotificationPrefs: (prefs: NotificationPrefs): Promise<NotificationSettingsResponse> =>
      request("PUT", PATHS.settings, { body: prefs, schema: notificationSettingsResponseSchema }),
    addPushSubscription: async (subscription: PushSubscriptionRequest): Promise<string> =>
      (await request("POST", PATHS.subscriptions, { body: subscription, schema: subscriptionCreatedSchema })).id,
    removePushSubscription: (endpoint: string): Promise<void> => request("POST", PATHS.subscriptionsRemove, { body: { endpoint } }),
    listPushSubscriptions: async (): Promise<PushSubscriptionInfo[]> =>
      (await request("GET", PATHS.subscriptions, { schema: subscriptionListSchema })).subscriptions,
    sendTestNotification: (): Promise<SendResult> => request("POST", PATHS.test, { body: {}, schema: sendResultSchema }),
    listNotificationHistory: async (): Promise<SentNotification[]> => (await request("GET", PATHS.history, { schema: historyResponseSchema })).items,
  };
}

export type NotificationsApi = ReturnType<typeof createNotificationsApi>;

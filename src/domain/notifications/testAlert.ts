import type { AlertItem, NotificationClock } from "./notifications.types";
import { TEST_ALERT_BODY, TEST_ALERT_TITLE, TEST_KEY_PREFIX } from "./notifications.constants";

export function testAlert(clock: NotificationClock): AlertItem {
  return {
    key: `${TEST_KEY_PREFIX}${clock.date}T${clock.time}`,
    kind: "weekly_summary",
    title: TEST_ALERT_TITLE,
    body: TEST_ALERT_BODY,
    url: "/reglages",
    date: clock.date,
  };
}

import type { AlertItem, PushPayload } from "./notifications.types";
import { PUSH_PAYLOAD_MAX_BYTES, TEST_KEY_PREFIX } from "./notifications.constants";

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export function pushPayload(alert: AlertItem): PushPayload {
  const payload: PushPayload = {
    title: clip(alert.title, 120),
    body: clip(alert.body, 400),
    url: alert.url,
    tag: alert.key,
    kind: alert.key.startsWith(TEST_KEY_PREFIX) ? "test" : alert.kind,
  };
  if (JSON.stringify(payload).length > PUSH_PAYLOAD_MAX_BYTES) payload.body = clip(payload.body, 200);
  return payload;
}

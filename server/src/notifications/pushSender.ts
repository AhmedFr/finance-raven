import { generateRequestDetails } from "web-push";
import type { VapidConfig } from "../app.types";
import { isEndpointReachable } from "./endpointGuard";
import { PUSH_TIMEOUT_MS, PUSH_TTL_SECONDS } from "./notifications.constants";
import type { PushOutcome, PushSender, PushSenderOptions, PushTarget } from "./notifications.types";

type FetchImpl = typeof fetch;

function isGone(status: number): boolean {
  return status === 404 || status === 410;
}

export function createPushSender(vapid: VapidConfig | null, fetchImpl: FetchImpl = fetch, options: PushSenderOptions = {}): PushSender {
  return {
    async send(subscription: PushTarget, payload): Promise<PushOutcome> {
      if (vapid === null) return { ok: false, status: 0, gone: false };
      try {
        if (options.resolveHost && !(await isEndpointReachable(subscription.endpoint, options.resolveHost))) {
          return { ok: false, status: 0, gone: false };
        }
        const request = generateRequestDetails(
          { endpoint: subscription.endpoint, keys: { p256dh: subscription.p256dh, auth: subscription.auth } },
          JSON.stringify(payload),
          {
            TTL: PUSH_TTL_SECONDS,
            contentEncoding: "aes128gcm",
            vapidDetails: { subject: vapid.subject, publicKey: vapid.publicKey, privateKey: vapid.privateKey },
          },
        );
        const response = await fetchImpl(request.endpoint, {
          method: request.method,
          headers: Object.fromEntries(Object.entries(request.headers).map(([name, value]) => [name, String(value)])),
          redirect: "manual",
          signal: AbortSignal.timeout(options.timeoutMs ?? PUSH_TIMEOUT_MS),
          body: new Uint8Array(request.body as Buffer),
        });
        if (response.status >= 300 && response.status < 400) return { ok: false, status: response.status, gone: false };
        return { ok: response.ok, status: response.status, gone: isGone(response.status) };
      } catch {
        return { ok: false, status: 0, gone: false };
      }
    },
  };
}

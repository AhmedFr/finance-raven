import type { Page } from "@playwright/test";

export interface FakeSubscriptionInit {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export async function installFakePushSubscription(page: Page, init: FakeSubscriptionInit): Promise<void> {
  await page.addInitScript((fake) => {
    const STORAGE_KEY = "finance-raven:e2e-fake-push";
    const decode = (value: string): ArrayBuffer => {
      const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
      const raw = atob(padded);
      const bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
      return bytes.buffer;
    };
    const subscription = {
      endpoint: fake.endpoint,
      expirationTime: null,
      options: { userVisibleOnly: true },
      getKey: (name: string) => (name === "p256dh" ? decode(fake.p256dh) : name === "auth" ? decode(fake.auth) : null),
      toJSON: () => ({ endpoint: fake.endpoint, expirationTime: null, keys: { p256dh: fake.p256dh, auth: fake.auth } }),
      unsubscribe: async () => {
        localStorage.removeItem(STORAGE_KEY);
        return true;
      },
    };
    Object.defineProperty(Notification, "permission", { configurable: true, get: () => "granted" });
    Notification.requestPermission = async () => "granted";
    const proto = window.PushManager.prototype as unknown as Record<string, unknown>;
    proto.subscribe = async () => {
      localStorage.setItem(STORAGE_KEY, "1");
      return subscription;
    };
    proto.getSubscription = async () => (localStorage.getItem(STORAGE_KEY) ? subscription : null);
  }, init);
}

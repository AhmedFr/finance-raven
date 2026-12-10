import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const addPushSubscription = vi.fn();
const removePushSubscription = vi.fn();
vi.mock("../client", () => ({ notificationsApi: { addPushSubscription: (...a: unknown[]) => addPushSubscription(...a), removePushSubscription: (...a: unknown[]) => removePushSubscription(...a) } }));

import { currentPushState, subscribePush, unsubscribePush } from "./pushClient";

const KEY = "BPublicKeyExampl";

function fakeSubscription() {
  const bytes = (n: number) => new Uint8Array(4).fill(n).buffer;
  return {
    endpoint: "https://push.example.test/abc",
    getKey: (name: string) => (name === "p256dh" ? bytes(251) : bytes(252)),
    unsubscribe: vi.fn().mockResolvedValue(true),
  };
}

interface Setup {
  permission: NotificationPermission;
  existing: ReturnType<typeof fakeSubscription> | null;
  requested?: NotificationPermission;
}

function install({ permission, existing, requested = "granted" }: Setup) {
  const created = fakeSubscription();
  const pushManager = { getSubscription: vi.fn().mockResolvedValue(existing), subscribe: vi.fn().mockResolvedValue(created) };
  vi.stubGlobal("PushManager", class {});
  vi.stubGlobal("Notification", Object.assign(class {}, { permission, requestPermission: vi.fn().mockResolvedValue(requested) }));
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { ready: Promise.resolve({ pushManager }) } });
  return { pushManager, created };
}

beforeEach(() => {
  addPushSubscription.mockReset().mockResolvedValue("id");
  removePushSubscription.mockReset().mockResolvedValue(undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  Reflect.deleteProperty(navigator, "serviceWorker");
});

describe("currentPushState", () => {
  it("is unsupported without a service worker", async () => {
    vi.stubGlobal("PushManager", class {});
    expect(await currentPushState()).toBe("unsupported");
  });

  it("is denied when the permission is refused", async () => {
    install({ permission: "denied", existing: null });
    expect(await currentPushState()).toBe("denied");
  });

  it("is subscribed when a subscription exists", async () => {
    install({ permission: "granted", existing: fakeSubscription() });
    expect(await currentPushState()).toBe("subscribed");
  });

  it("is unsubscribed otherwise", async () => {
    install({ permission: "default", existing: null });
    expect(await currentPushState()).toBe("unsubscribed");
  });
});

describe("subscribePush", () => {
  it("subscribes with the application server key and posts the subscription", async () => {
    const { pushManager } = install({ permission: "default", existing: null });
    expect(await subscribePush(KEY, "Mac")).toBe("subscribed");
    const options = pushManager.subscribe.mock.calls[0][0] as { userVisibleOnly: boolean; applicationServerKey: Uint8Array };
    expect(options.userVisibleOnly).toBe(true);
    expect(options.applicationServerKey).toBeInstanceOf(Uint8Array);
    expect(addPushSubscription).toHaveBeenCalledWith({
      endpoint: "https://push.example.test/abc",
      keys: { p256dh: "-_v7-w", auth: "_Pz8_A" },
      label: "Mac",
    });
  });

  it("does not subscribe when the permission is refused", async () => {
    const { pushManager } = install({ permission: "default", existing: null, requested: "denied" });
    expect(await subscribePush(KEY, "Mac")).toBe("denied");
    expect(pushManager.subscribe).not.toHaveBeenCalled();
    expect(addPushSubscription).not.toHaveBeenCalled();
  });

  it("reports unsupported browsers", async () => {
    expect(await subscribePush(KEY, "Mac")).toBe("unsupported");
  });
});

describe("unsubscribePush", () => {
  it("removes the subscription on the server then in the browser", async () => {
    const existing = fakeSubscription();
    install({ permission: "granted", existing });
    expect(await unsubscribePush()).toBe("unsubscribed");
    expect(removePushSubscription).toHaveBeenCalledWith("https://push.example.test/abc");
    expect(existing.unsubscribe).toHaveBeenCalledOnce();
  });

  it("does nothing without a subscription", async () => {
    install({ permission: "granted", existing: null });
    await unsubscribePush();
    expect(removePushSubscription).not.toHaveBeenCalled();
  });
});

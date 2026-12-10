import { describe, expect, it, vi } from "vitest";
import { DEFAULT_PREFS_FIXTURE } from "../../features/notifications/testing/fixtures";
import { createNotificationsApi } from "./notificationsApi";
import { createRequester } from "./request";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

const SETTINGS = {
  prefs: DEFAULT_PREFS_FIXTURE,
  server: { pushAvailable: true, vapidPublicKey: "BKey", emailAvailable: false, ownerEmail: "owner@example.test" },
};

describe("notificationsApi", () => {
  it("parses the settings response and calls the contract path", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(SETTINGS));
    const api = createNotificationsApi(createRequester(fetchMock));
    const result = await api.getNotificationSettings();
    expect(result.server.vapidPublicKey).toBe("BKey");
    expect(fetchMock).toHaveBeenCalledWith("/api/notifications/settings", expect.objectContaining({ method: "GET" }));
  });

  it("rejects a settings response that does not match the schema", async () => {
    const api = createNotificationsApi(createRequester(vi.fn().mockResolvedValue(jsonResponse({ prefs: {} }))));
    await expect(api.getNotificationSettings()).rejects.toMatchObject({ code: "internal" });
  });

  it("sends the prefs with PUT", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(SETTINGS));
    await createNotificationsApi(createRequester(fetchMock)).saveNotificationPrefs(DEFAULT_PREFS_FIXTURE);
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.method).toBe("PUT");
    expect(JSON.parse(String(init.body))).toEqual(DEFAULT_PREFS_FIXTURE);
  });

  it("posts a subscription and returns its id", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ id: "sub1" }, 201));
    const id = await createNotificationsApi(createRequester(fetchMock)).addPushSubscription({
      endpoint: "https://push.example.test/abc",
      keys: { p256dh: "k", auth: "a" },
      label: "Mon iPhone",
    });
    expect(id).toBe("sub1");
  });

  it("posts the endpoint to remove a subscription", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    await createNotificationsApi(createRequester(fetchMock)).removePushSubscription("https://push.example.test/abc");
    const [path, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(path).toBe("/api/notifications/subscriptions/remove");
    expect(JSON.parse(String(init.body))).toEqual({ endpoint: "https://push.example.test/abc" });
  });

  it("parses the test send results and the history", async () => {
    const results = { results: [{ channel: "push", ok: true, detail: "envoyé" }] };
    const items = { items: [{ key: "k", kind: "deadline", title: "T", sentAt: "2026-12-10T08:00:00.000Z", channels: results.results }] };
    const fetchMock = vi.fn().mockResolvedValueOnce(jsonResponse(results)).mockResolvedValueOnce(jsonResponse(items));
    const api = createNotificationsApi(createRequester(fetchMock));
    expect((await api.sendTestNotification()).results[0].ok).toBe(true);
    expect((await api.listNotificationHistory())[0].title).toBe("T");
  });

  it("lists the subscriptions", async () => {
    const list = { subscriptions: [{ id: "a", label: "iPhone", endpointHost: "push.example.test", createdAt: "2026-12-10T08:00:00.000Z" }] };
    const api = createNotificationsApi(createRequester(vi.fn().mockResolvedValue(jsonResponse(list))));
    expect(await api.listPushSubscriptions()).toHaveLength(1);
  });
});

import { describe, expect, it } from "vitest";
import { recordingFetch, target, vapidConfig } from "./notifications.fixtures";
import { createPushSender } from "./pushSender";

const payload = { title: "Notification de test", body: "Corps secret", url: "/reglages", tag: "test:x", kind: "test" as const };

describe("push sender", () => {
  it("posts an aes128gcm encrypted body with TTL and VAPID authorization", async () => {
    const recorder = recordingFetch();
    const sender = createPushSender(vapidConfig(), recorder.fetchImpl);
    const outcome = await sender.send(target("https://push.example.test/send/abc"), payload);
    expect(outcome).toEqual({ ok: true, status: 201, gone: false });
    const [call] = recorder.calls;
    expect(call?.url).toBe("https://push.example.test/send/abc");
    expect(call?.method).toBe("POST");
    expect(call?.headers["Content-Encoding"]).toBe("aes128gcm");
    expect(call?.headers["TTL"]).toBe("86400");
    expect(call?.headers["Authorization"]).toMatch(/^vapid t=.+, k=.+$/);
    const body = Buffer.from(call?.body ?? []);
    expect(body.length).toBeGreaterThan(86);
    expect(body.toString("utf8")).not.toContain("Corps secret");
  });

  it("flags 404 and 410 as gone and other failures as retryable", async () => {
    const statuses = [404, 410, 500];
    const outcomes = [];
    for (const status of statuses) {
      const sender = createPushSender(vapidConfig(), recordingFetch(() => status).fetchImpl);
      outcomes.push(await sender.send(target(), payload));
    }
    expect(outcomes.map((o) => o.gone)).toEqual([true, true, false]);
    expect(outcomes.every((o) => !o.ok)).toBe(true);
  });

  it("reports a network error as not ok without throwing", async () => {
    const sender = createPushSender(vapidConfig(), (async () => {
      throw new Error("offline");
    }) as typeof fetch);
    expect(await sender.send(target(), payload)).toEqual({ ok: false, status: 0, gone: false });
  });

  it("does nothing without VAPID keys", async () => {
    const recorder = recordingFetch();
    const outcome = await createPushSender(null, recorder.fetchImpl).send(target(), payload);
    expect(outcome.ok).toBe(false);
    expect(recorder.calls).toHaveLength(0);
  });

  it("asks for manual redirects and treats a 3xx answer as a failure", async () => {
    const recorder = recordingFetch(() => 307);
    const sender = createPushSender(vapidConfig(), recorder.fetchImpl);
    expect(await sender.send(target("https://push.example.test/x"), payload)).toEqual({ ok: false, status: 307, gone: false });
  });

  it("refuses to send to a host resolving to a private address", async () => {
    const recorder = recordingFetch();
    const sender = createPushSender(vapidConfig(), recorder.fetchImpl, { resolveHost: async () => ["10.0.0.7"] });
    expect(await sender.send(target("https://push.example.test/x"), payload)).toEqual({ ok: false, status: 0, gone: false });
    expect(recorder.calls).toHaveLength(0);
  });

  it("sends when every resolved address is public", async () => {
    const recorder = recordingFetch();
    const sender = createPushSender(vapidConfig(), recorder.fetchImpl, { resolveHost: async () => ["8.8.8.8"] });
    expect((await sender.send(target("https://push.example.test/x"), payload)).ok).toBe(true);
    expect(recorder.calls).toHaveLength(1);
  });

  it("gives up on an endpoint that never answers", async () => {
    const hanging = ((_input: unknown, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted")));
      })) as typeof fetch;
    const sender = createPushSender(vapidConfig(), hanging, { timeoutMs: 20 });
    expect(await sender.send(target("https://push.example.test/x"), payload)).toEqual({ ok: false, status: 0, gone: false });
  });
});

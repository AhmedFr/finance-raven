import type { BrowserContext, CDPSession, Page } from "@playwright/test";

export interface PushMessageRecord {
  type: string;
  payload: { title: string; body: string; url: string; tag: string; kind: string };
}

export interface ServiceWorkerPush {
  deliver: (plaintext: string) => Promise<void>;
  messages: () => Promise<PushMessageRecord[]>;
  shownNotifications: () => Promise<Array<{ title: string; tag: string; url: string }>>;
}

interface WorkerRegistration {
  registrationId: string;
  scopeURL: string;
}

const MESSAGE_STORE = "__financeRavenPushMessages";

export async function recordServiceWorkerMessages(page: Page): Promise<void> {
  await page.addInitScript((store) => {
    const target = window as unknown as Record<string, unknown[]>;
    target[store] = [];
    navigator.serviceWorker.addEventListener("message", (event) => target[store].push(event.data));
    navigator.serviceWorker.startMessages();
  }, MESSAGE_STORE);
}

async function findRegistration(cdp: CDPSession, origin: string): Promise<WorkerRegistration> {
  const registrations = new Map<string, WorkerRegistration>();
  cdp.on("ServiceWorker.workerRegistrationUpdated", (event: { registrations: WorkerRegistration[] }) => {
    for (const registration of event.registrations) registrations.set(registration.registrationId, registration);
  });
  await cdp.send("ServiceWorker.enable");
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    const found = [...registrations.values()].find((r) => r.scopeURL.startsWith(origin));
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No service worker registration found for ${origin}`);
}

export async function attachServiceWorkerPush(context: BrowserContext, page: Page): Promise<ServiceWorkerPush> {
  const origin = new URL(page.url()).origin;
  const cdp = await context.newCDPSession(page);
  const registration = await findRegistration(cdp, origin);
  return {
    deliver: async (plaintext) => {
      await cdp.send("ServiceWorker.deliverPushMessage", { origin, registrationId: registration.registrationId, data: plaintext });
    },
    messages: () => page.evaluate((store) => ((window as unknown as Record<string, unknown[]>)[store] ?? []) as PushMessageRecord[], MESSAGE_STORE),
    shownNotifications: () =>
      page.evaluate(async () => {
        const reg = await navigator.serviceWorker.ready;
        const notifications = await reg.getNotifications();
        return notifications.map((n) => ({ title: n.title, tag: n.tag, url: (n.data as { url: string }).url }));
      }),
  };
}

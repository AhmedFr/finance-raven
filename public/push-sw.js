const FALLBACK_TITLE = "finance-raven";
const FALLBACK_URL = "/";

function safeUrl(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return FALLBACK_URL;
  try {
    const resolved = new URL(value, self.location.origin);
    return resolved.origin === self.location.origin ? resolved.pathname + resolved.search + resolved.hash : FALLBACK_URL;
  } catch {
    return FALLBACK_URL;
  }
}

function readPayload(event) {
  try {
    const payload = event.data ? event.data.json() : null;
    if (payload && typeof payload === "object" && typeof payload.title === "string") return payload;
  } catch {
    return null;
  }
  return null;
}

self.addEventListener("push", (event) => {
  const payload = readPayload(event);
  const title = payload ? payload.title : FALLBACK_TITLE;
  const url = payload ? safeUrl(payload.url) : FALLBACK_URL;
  const show = self.registration.showNotification(title, {
    body: payload && typeof payload.body === "string" ? payload.body : "",
    tag: payload && typeof payload.tag === "string" ? payload.tag : undefined,
    data: { url },
    icon: "/pwa-192x192.png",
  });
  const notify = (async () => {
    if (!payload) return;
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of clients) client.postMessage({ type: "finance-raven:push", payload });
  })();
  event.waitUntil(Promise.allSettled([show, notify]));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(safeUrl(event.notification.data && event.notification.data.url), self.location.origin).href;
  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const existing = clients.find((client) => new URL(client.url).origin === self.location.origin);
      if (existing) {
        try {
          await existing.focus();
          if ("navigate" in existing) await existing.navigate(url);
          return;
        } catch {
          await self.clients.openWindow(url);
          return;
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});

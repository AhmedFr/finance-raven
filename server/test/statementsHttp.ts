import type { Harness } from "./appHarness";
import { TEST_ORIGIN } from "./testConfig";

export function statementsClient(h: Harness, cookie: string) {
  const headers = { cookie, "content-type": "application/json" };
  return {
    get: (path: string) => h.app.request(path, { headers: { cookie } }),
    send: (method: string, path: string, body?: unknown) =>
      h.app.request(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
    remove: (path: string) => h.app.request(path, { method: "DELETE", headers: { cookie, origin: TEST_ORIGIN } }),
  };
}

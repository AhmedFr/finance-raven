import { devices } from "@playwright/test";
import type { Browser, BrowserContext } from "@playwright/test";
import { INSTANCE_URL, LOCAL_URL } from "../constants";
import { STATEMENTS_API_PATHS } from "../../src/instance/api/statementsContract";

const { defaultBrowserType: _ignored, ...iphone } = devices["iPhone 13"];

export function newInstanceContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ ...iphone, baseURL: INSTANCE_URL });
}

export async function newProfileRatesInstanceContext(browser: Browser): Promise<BrowserContext> {
  const context = await browser.newContext({ ...iphone, baseURL: INSTANCE_URL, serviceWorkers: "block" });
  await context.route(
    (url) => url.pathname === STATEMENTS_API_PATHS.fxRates,
    (route) => route.fulfill({ json: { rates: [] } }),
  );
  return context;
}

export function newLocalContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ ...iphone, baseURL: LOCAL_URL });
}

export function newDesktopInstanceContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ viewport: { width: 1280, height: 800 }, baseURL: INSTANCE_URL });
}

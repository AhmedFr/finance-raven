import { devices } from "@playwright/test";
import type { Browser, BrowserContext } from "@playwright/test";
import { INSTANCE_URL, LOCAL_URL } from "../constants";

const { defaultBrowserType: _ignored, ...iphone } = devices["iPhone 13"];

export function newInstanceContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ ...iphone, baseURL: INSTANCE_URL });
}

export function newLocalContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ ...iphone, baseURL: LOCAL_URL });
}

export function newDesktopInstanceContext(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ viewport: { width: 1280, height: 800 }, baseURL: INSTANCE_URL });
}

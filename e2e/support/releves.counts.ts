import { expect } from "@playwright/test";
import type { Locator } from "@playwright/test";

export async function readCount(locator: Locator): Promise<number> {
  await expect(locator).toBeVisible();
  const text = await locator.innerText();
  const match = text.match(/\d+/);
  if (!match) throw new Error(`No number in "${text}"`);
  return Number(match[0]);
}

export async function readOptionalCount(locator: Locator): Promise<number> {
  if ((await locator.count()) === 0) return 0;
  return readCount(locator);
}

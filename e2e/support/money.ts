import type { Locator } from "@playwright/test";

const AMOUNT = /([-+−–])?\s*(\d{1,3}(?:[\s  .]\d{3})*|\d+)(?:,(\d{1,2}))?\s*(?:€|EUR)/;

export function parseEuros(text: string): number {
  const match = text.match(AMOUNT);
  if (!match) throw new Error(`No euro amount in "${text}"`);
  const [, sign, integer, decimals] = match;
  const digits = (integer ?? "").replace(/[\s  .]/g, "");
  const value = Number(`${digits}.${decimals ?? "0"}`);
  return sign !== undefined && sign !== "+" ? -value : value;
}

export async function readEuros(locator: Locator): Promise<number> {
  return parseEuros(await locator.innerText());
}

export const toCents = (value: number): number => Math.round(value * 100);

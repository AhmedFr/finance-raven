import { readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = join(process.cwd(), "fixtures", "releves");

export const fixturePath = (name: string): string => join(DIR, name);

export const fixtureBytes = (name: string): Buffer => readFileSync(fixturePath(name));

export function csvDataRows(name: string): number {
  const lines = fixtureBytes(name).toString("latin1").split(/\r?\n/).filter((l) => l.trim() !== "");
  return lines.length - 1;
}

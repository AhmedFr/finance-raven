import { readFileSync } from "node:fs";
import { join } from "node:path";

export const budgetFixturePath = (name: string): string => join(process.cwd(), "fixtures", "budget", name);

export const budgetFixtureBytes = (name: string): Buffer => readFileSync(budgetFixturePath(name));

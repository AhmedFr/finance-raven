import type { Context } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { jsonError } from "../http";
import { importedState, initialState, parseBackup, todayIso } from "../shared";
import { readState, writeState } from "./stateRepository";

const MAX_ATTEMPTS = 3;

export function createImportHandler(deps: AppDeps) {
  return async (c: Context<AppEnv>) => {
    const parsed = parseBackup(await c.req.text());
    if (!parsed.ok) return jsonError(c, 400, "invalid_backup", parsed.error);
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
      const current = await readState(deps.db);
      const base = current.data ?? initialState(todayIso());
      const result = await writeState(deps.db, current.revision, importedState(parsed.data, base), deps.now());
      if (result.ok) return c.json(result.document);
    }
    return c.json({ error: "conflict", current: await readState(deps.db) }, 409);
  };
}

import { randomUUID } from "node:crypto";
import type { Context } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { isUniqueViolation } from "../auth/isUniqueViolation";
import { jsonError } from "../http";
import { importedState, initialState, parseBackup, todayIso } from "../shared";
import { hasDanglingReferences } from "../statements/references";
import { replaceStatementsData } from "../statements/dataRepository";
import { appendJournal, backupImportedEvent } from "../../../src/domain/journal";
import { readState, writeState } from "./stateRepository";

const MAX_ATTEMPTS = 3;

export function createImportHandler(deps: AppDeps) {
  return async (c: Context<AppEnv>) => {
    const parsed = parseBackup(await c.req.text());
    if (!parsed.ok) return jsonError(c, 400, "invalid_backup", parsed.error);
    if (parsed.statements !== null && hasDanglingReferences(parsed.statements)) return jsonError(c, 400, "invalid_request");
    try {
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        const result = await deps.db.transaction(async (tx) => {
          const current = await readState(tx);
          const base = current.data ?? initialState(todayIso());
          const imported = importedState(parsed.data, base, !parsed.hasBudget && parsed.statements === null);
          const event = backupImportedEvent({ id: randomUUID(), at: deps.now().toISOString() }, { entries: imported.entries.length, sources: imported.sources.length });
          const recorded = { ...imported, control: { ...imported.control, journal: appendJournal(imported.control.journal, [event]) } };
          const written = await writeState(tx, current.revision, recorded, deps.now());
          if (written.ok && parsed.statements !== null) await replaceStatementsData(tx, parsed.statements);
          return written;
        });
        if (result.ok) return c.json(result.document);
      }
    } catch (error) {
      if (isUniqueViolation(error)) return jsonError(c, 409, "conflict");
      throw error;
    }
    return c.json({ error: "conflict", current: await readState(deps.db) }, 409);
  };
}

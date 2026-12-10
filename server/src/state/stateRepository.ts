import { and, eq } from "drizzle-orm";
import type { Executor } from "../statements/executor.types";
import { APP_STATE_ID, appState } from "../db/schema/appState";
import { STORE_VERSION, migrateState } from "../shared";
import type { AppState, StateDocument } from "../shared";

type Row = typeof appState.$inferSelect;

export const EMPTY_DOCUMENT: StateDocument = {
  revision: 0,
  schemaVersion: STORE_VERSION,
  data: null,
  updatedAt: null,
};

function toDocument(row: Row): StateDocument {
  const stale = row.schemaVersion < STORE_VERSION;
  return {
    revision: row.revision,
    schemaVersion: stale ? STORE_VERSION : row.schemaVersion,
    data: stale ? migrateState(row.data, row.schemaVersion) : row.data,
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function readState(db: Executor): Promise<StateDocument> {
  const [row] = await db.select().from(appState).where(eq(appState.id, APP_STATE_ID));
  return row ? toDocument(row) : EMPTY_DOCUMENT;
}

export type WriteResult = { ok: true; document: StateDocument } | { ok: false; current: StateDocument };

export async function writeState(db: Executor, baseRevision: number, data: AppState, now: Date): Promise<WriteResult> {
  const values = { schemaVersion: STORE_VERSION, data, updatedAt: now };
  const [row] =
    baseRevision === 0
      ? await db
          .insert(appState)
          .values({ id: APP_STATE_ID, revision: 1, ...values })
          .onConflictDoNothing()
          .returning()
      : await db
          .update(appState)
          .set({ revision: baseRevision + 1, ...values })
          .where(and(eq(appState.id, APP_STATE_ID), eq(appState.revision, baseRevision)))
          .returning();
  if (row) return { ok: true, document: toDocument(row) };
  return { ok: false, current: await readState(db) };
}

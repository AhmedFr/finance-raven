import { eq } from "drizzle-orm";
import { statementFiles } from "../db/schema";
import type { Executor } from "./executor.types";

export interface StoredFile {
  bytes: Buffer;
  mime: string;
  size: number;
  sha256: string;
}

export async function storeFile(db: Executor, statementId: string, file: StoredFile): Promise<void> {
  await db.insert(statementFiles).values({ statementId, ...file });
}

export async function readFile(db: Executor, statementId: string): Promise<StoredFile | null> {
  const [row] = await db.select().from(statementFiles).where(eq(statementFiles.statementId, statementId));
  return row ? { bytes: row.bytes, mime: row.mime, size: row.size, sha256: row.sha256 } : null;
}

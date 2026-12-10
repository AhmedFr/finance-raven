import { eq } from "drizzle-orm";
import type { StoredProof } from "../../../src/instance/api/declarationsContract";
import type { Db } from "../db/client";
import { declarationFiles } from "../db/schema";

export interface ProofInput {
  declarationId: string;
  fileName: string;
  mime: string;
  size: number;
  sha256: string;
  bytes: Buffer;
  uploadedAt: Date;
}

const META_COLUMNS = {
  declarationId: declarationFiles.declarationId,
  fileName: declarationFiles.fileName,
  mime: declarationFiles.mime,
  size: declarationFiles.size,
  sha256: declarationFiles.sha256,
  uploadedAt: declarationFiles.uploadedAt,
};

type MetaRow = { declarationId: string; fileName: string; mime: string; size: number; sha256: string; uploadedAt: Date };

function toStored(row: MetaRow): StoredProof {
  return {
    declarationId: row.declarationId,
    fileName: row.fileName,
    mime: row.mime as StoredProof["mime"],
    size: row.size,
    sha256: row.sha256,
    uploadedAt: row.uploadedAt.toISOString(),
  };
}

export async function upsertProof(db: Db, input: ProofInput): Promise<StoredProof> {
  const [row] = await db
    .insert(declarationFiles)
    .values(input)
    .onConflictDoUpdate({ target: declarationFiles.declarationId, set: { fileName: input.fileName, mime: input.mime, size: input.size, sha256: input.sha256, bytes: input.bytes, uploadedAt: input.uploadedAt } })
    .returning(META_COLUMNS);
  if (!row) throw new Error("proof not stored");
  return toStored(row);
}

export async function listProofs(db: Db): Promise<StoredProof[]> {
  const rows = await db.select(META_COLUMNS).from(declarationFiles).orderBy(declarationFiles.declarationId);
  return rows.map(toStored);
}

export async function readProof(db: Db, declarationId: string) {
  const [row] = await db.select().from(declarationFiles).where(eq(declarationFiles.declarationId, declarationId));
  return row ?? null;
}

export async function deleteProof(db: Db, declarationId: string): Promise<boolean> {
  const rows = await db.delete(declarationFiles).where(eq(declarationFiles.declarationId, declarationId)).returning({ id: declarationFiles.declarationId });
  return rows.length > 0;
}

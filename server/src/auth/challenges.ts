import { eq, lte } from "drizzle-orm";
import { z } from "zod";
import type { AppDeps } from "../app.types";
import { webauthnChallenges } from "../db/schema";
import { CHALLENGE_TTL_MS } from "./auth.constants";

export type ChallengeKind = "registration" | "authentication";

export interface ConsumedChallenge {
  challenge: string;
  userId: string | null;
}

export async function createChallenge(
  deps: AppDeps,
  kind: ChallengeKind,
  challenge: string,
  userId: string | null,
): Promise<string> {
  const now = deps.now();
  const [row] = await deps.db
    .insert(webauthnChallenges)
    .values({ kind, challenge, userId, createdAt: now, expiresAt: new Date(now.getTime() + CHALLENGE_TTL_MS) })
    .returning({ id: webauthnChallenges.id });
  if (!row) throw new Error("challenge not stored");
  return row.id;
}

export async function consumeChallenge(
  deps: AppDeps,
  id: string,
  kind: ChallengeKind,
): Promise<ConsumedChallenge | null> {
  if (!z.uuid().safeParse(id).success) return null;
  const [row] = await deps.db.delete(webauthnChallenges).where(eq(webauthnChallenges.id, id)).returning();
  if (!row || row.kind !== kind || row.expiresAt.getTime() <= deps.now().getTime()) return null;
  return { challenge: row.challenge, userId: row.userId };
}

export async function purgeExpiredChallenges(deps: AppDeps): Promise<void> {
  await deps.db.delete(webauthnChallenges).where(lte(webauthnChallenges.expiresAt, deps.now()));
}

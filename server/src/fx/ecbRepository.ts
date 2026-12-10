import { and, asc, desc, gte, lte } from "drizzle-orm";
import type { EcbRate } from "../../../src/domain/fx/rates.types";
import type { Db } from "../db/client";
import { ecbRates } from "../db/schema";
import { chunk } from "../statements/chunk";
import { ECB_INSERT_CHUNK } from "./fx.constants";

export async function latestRateDate(db: Db): Promise<string | null> {
  const [row] = await db.select({ date: ecbRates.date }).from(ecbRates).orderBy(desc(ecbRates.date)).limit(1);
  return row?.date ?? null;
}

export async function insertRates(db: Db, rates: EcbRate[]): Promise<number> {
  return db.transaction(async (tx) => {
    let inserted = 0;
    for (const part of chunk(rates, ECB_INSERT_CHUNK)) {
      const rows = await tx
        .insert(ecbRates)
        .values(part)
        .onConflictDoNothing()
        .returning({ date: ecbRates.date });
      inserted += rows.length;
    }
    return inserted;
  });
}

export async function listRates(db: Db, from: string, to: string): Promise<EcbRate[]> {
  return db
    .select()
    .from(ecbRates)
    .where(and(gte(ecbRates.date, from), lte(ecbRates.date, to)))
    .orderBy(asc(ecbRates.date), asc(ecbRates.currency));
}

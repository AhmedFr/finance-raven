import type { Currency } from "../../../../domain/model.types";
import type { Account } from "../../../../domain/statements/statements.types";
import type { GroupChoice, ReadyFile, TargetBucket } from "./importFlow.types";
import { defaultChoice, groupByCurrency } from "./importGroups";

export function bucketKey(bank: string, currency: Currency): string {
  return `${bank.trim().toLowerCase()}|${currency}`;
}

export function sortReadyFiles(files: ReadyFile[]): ReadyFile[] {
  return [...files].sort((a, b) => {
    const byStart = a.result.periodStart.localeCompare(b.result.periodStart);
    if (byStart !== 0) return byStart;
    return a.file.name.localeCompare(b.file.name);
  });
}

export function buildBuckets(files: ReadyFile[]): TargetBucket[] {
  const buckets = new Map<string, TargetBucket>();
  for (const item of files) {
    for (const group of groupByCurrency(item.result)) {
      const key = bucketKey(item.result.bank, group.currency);
      const existing = buckets.get(key);
      if (existing) existing.fileCount += 1;
      else buckets.set(key, { key, bank: item.result.bank, currency: group.currency, fileCount: 1 });
    }
  }
  return Array.from(buckets.values());
}

export function buildDefaultChoices(buckets: TargetBucket[], accounts: Account[], previous: Map<string, GroupChoice> = new Map()): GroupChoice[] {
  return buckets.map((bucket) => {
    const reused = previous.get(bucket.key);
    if (reused) return reused;
    return defaultChoice({ currency: bucket.currency, rows: [], endBalance: null }, bucket.bank, accounts);
  });
}

export function batchPeriodRange(files: ReadyFile[]): { from: string; to: string } | null {
  if (files.length === 0) return null;
  let from = files[0].result.periodStart;
  let to = files[0].result.periodEnd;
  for (const item of files.slice(1)) {
    if (item.result.periodStart < from) from = item.result.periodStart;
    if (item.result.periodEnd > to) to = item.result.periodEnd;
  }
  return { from, to };
}

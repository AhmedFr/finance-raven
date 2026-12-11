import type { RateLookup } from "../../../../domain/fx/rates.types";
import { planImport } from "../../../../domain/statements";
import type { Account, BalanceSnapshot, ImportPlan, Transaction } from "../../../../domain/statements/statements.types";
import { newId } from "../../../../lib/newId";
import { bucketKey } from "./importBuckets";
import type { ImportState, PlannedBatchItem, PlannedTarget } from "./importFlow.types";
import { groupByCurrency } from "./importGroups";
import { accountForChoice } from "./importPlans";

type ReadyState = Extract<ImportState, { step: "ready" }>;

export interface PlannedBatch {
  targets: PlannedTarget[];
  items: PlannedBatchItem[];
}

function latestBalance(balances: BalanceSnapshot[]): BalanceSnapshot[] {
  if (balances.length <= 1) return balances;
  const sorted = [...balances].sort((a, b) => a.date.localeCompare(b.date));
  return [sorted[sorted.length - 1]];
}

function combinePlans(items: PlannedBatchItem[]): ImportPlan {
  const first = items[0].plan;
  let periodStart = first.statement.periodStart;
  let periodEnd = first.statement.periodEnd;
  const candidates = [];
  const newTransactions = [];
  const transferLinks = [];
  const balances: BalanceSnapshot[] = [];
  let duplicateCount = 0;
  let transferCount = 0;

  for (const item of items) {
    const p = item.plan;
    if (p.statement.periodStart < periodStart) periodStart = p.statement.periodStart;
    if (p.statement.periodEnd > periodEnd) periodEnd = p.statement.periodEnd;
    candidates.push(...p.candidates);
    newTransactions.push(...p.newTransactions);
    transferLinks.push(...p.transferLinks);
    balances.push(...p.balances);
    duplicateCount += p.duplicateCount;
    transferCount += p.transferCount;
  }

  return {
    statement: { ...first.statement, periodStart, periodEnd, transactionCount: newTransactions.length },
    candidates,
    newTransactions,
    duplicateCount,
    transferLinks,
    transferCount,
    balances: latestBalance(balances),
  };
}

export function planReady(state: ReadyState, accounts: Account[], existing: Transaction[], rates: RateLookup, idGen: () => string = newId): PlannedBatch {
  const bucketIndex = new Map(state.buckets.map((bucket, index) => [bucket.key, index]));
  const itemsByBucket = new Map<string, PlannedBatchItem[]>();
  const orderedItems: PlannedBatchItem[] = [];
  const createdIds = new Set<string>();
  let running = existing;

  for (const readyFile of state.files) {
    const groups = groupByCurrency(readyFile.result);
    for (const group of groups) {
      const key = bucketKey(readyFile.result.bank, group.currency);
      const index = bucketIndex.get(key);
      if (index === undefined) continue;
      const choice = state.choices[index];
      const target = choice ? accountForChoice(choice, group, readyFile.result.bank, accounts) : null;
      if (!target) continue;
      const firstCreation = target.isNew && !createdIds.has(target.account.id);
      if (firstCreation) createdIds.add(target.account.id);
      const plan = planImport({
        account: target.account,
        rows: group.rows,
        endBalance: group.endBalance,
        fileName: readyFile.file.name,
        sha256: readyFile.file.sha256,
        readerId: readyFile.result.readerId,
        existing: running,
        rates,
        importedAt: state.importedAt,
        newId: idGen,
      });
      running = [...running, ...plan.newTransactions];
      const batchItem: PlannedBatchItem = { readyFile, group, account: target.account, isNew: firstCreation, plan };
      orderedItems.push(batchItem);
      const list = itemsByBucket.get(key) ?? [];
      list.push(batchItem);
      itemsByBucket.set(key, list);
    }
  }

  const targets: PlannedTarget[] = [];
  for (const bucket of state.buckets) {
    const items = itemsByBucket.get(bucket.key);
    if (!items || items.length === 0) continue;
    targets.push({
      bucket,
      account: items[0].account,
      isNew: items.some((item) => item.isNew),
      items,
      summaryPlan: items.length === 1 ? items[0].plan : combinePlans(items),
    });
  }
  return { targets, items: orderedItems };
}

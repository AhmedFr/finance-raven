import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "../../test/testDb";
import type { TestDb } from "../../test/testDb";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
});
afterAll(async () => {
  await t.close();
});

describe("statements migration", () => {
  it("creates the statements tables on an empty database", async () => {
    const { rows } = await t.pool.query<{ table_name: string }>(
      "select table_name from information_schema.tables where table_schema = 'public' order by table_name",
    );
    const names = rows.map((r) => r.table_name);
    for (const name of [
      "accounts",
      "statements",
      "statement_files",
      "transactions",
      "balance_snapshots",
      "column_mappings",
      "ecb_rates",
    ]) {
      expect(names).toContain(name);
    }
  });

  it("stores amounts as double precision and files as bytea", async () => {
    const { rows } = await t.pool.query<{ table_name: string; column_name: string; data_type: string }>(
      `select table_name, column_name, data_type from information_schema.columns
       where table_schema = 'public' and (column_name in ('amount', 'per_eur', 'opening_amount', 'bytes'))`,
    );
    const types = Object.fromEntries(rows.map((r) => [`${r.table_name}.${r.column_name}`, r.data_type]));
    expect(types["transactions.amount"]).toBe("double precision");
    expect(types["balance_snapshots.amount"]).toBe("double precision");
    expect(types["accounts.opening_amount"]).toBe("double precision");
    expect(types["ecb_rates.per_eur"]).toBe("double precision");
    expect(types["statement_files.bytes"]).toBe("bytea");
  });

  it("enforces unique fingerprints per account", async () => {
    await t.pool.query("insert into accounts (id, bank, label, currency, scope, kind) values ('a', 'b', 'l', 'EUR', 'pro', 'courant')");
    const insert = "insert into transactions (id, account_id, date, amount, currency, raw_label, fingerprint) values ($1, 'a', '2026-11-01', 1, 'EUR', 'x', 'fp')";
    await t.pool.query(insert, ["t1"]);
    await expect(t.pool.query(insert, ["t2"])).rejects.toThrow();
  });
});

describe("budget migration", () => {
  it("adds nullable category_rule_id and expense_ref columns to transactions", async () => {
    const { rows } = await t.pool.query<{ column_name: string; data_type: string; is_nullable: string }>(
      `select column_name, data_type, is_nullable from information_schema.columns
       where table_schema = 'public' and table_name = 'transactions' and column_name in ('category_rule_id', 'expense_ref')`,
    );
    expect(rows.map((r) => r.column_name).sort()).toEqual(["category_rule_id", "expense_ref"]);
    for (const r of rows) {
      expect(r.data_type).toBe("text");
      expect(r.is_nullable).toBe("YES");
    }
  });

  it("leaves existing rows with null values", async () => {
    const { rows } = await t.pool.query("select category_rule_id, expense_ref from transactions where id = 't1'");
    expect(rows[0]).toEqual({ category_rule_id: null, expense_ref: null });
  });
});

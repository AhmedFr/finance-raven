import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { appState, users } from "../src/db/schema";
import { createTestDb } from "./testDb";
import type { TestDb } from "./testDb";

let t: TestDb;
beforeAll(async () => {
  t = await createTestDb();
});
afterAll(async () => {
  await t.close();
});

describe("test database", () => {
  it("runs the committed migrations", async () => {
    expect(await t.db.select().from(appState)).toEqual([]);
  });

  it("allows a single owner account", async () => {
    await t.db.insert(users).values({ email: "a@example.test", passwordHash: "x" });
    await expect(t.db.insert(users).values({ email: "b@example.test", passwordHash: "y" })).rejects.toThrow();
  });
});

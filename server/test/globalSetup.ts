import { PostgreSqlContainer } from "@testcontainers/postgresql";
import type { StartedPostgreSqlContainer } from "@testcontainers/postgresql";
import type { TestProject } from "vitest/node";
import { ensureDockerHost } from "./dockerHost";
import { TEST_POSTGRES_IMAGE } from "./testDb.constants";

let container: StartedPostgreSqlContainer | null = null;

export async function setup(project: TestProject): Promise<void> {
  const given = process.env.TEST_DATABASE_URL;
  if (given) {
    project.provide("adminDatabaseUrl", given);
    return;
  }
  ensureDockerHost();
  container = await new PostgreSqlContainer(TEST_POSTGRES_IMAGE).start();
  project.provide("adminDatabaseUrl", container.getConnectionUri());
}

export async function teardown(): Promise<void> {
  await container?.stop();
}

declare module "vitest" {
  export interface ProvidedContext {
    adminDatabaseUrl: string;
  }
}

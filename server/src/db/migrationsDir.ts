import { fileURLToPath } from "node:url";

export const SOURCE_MIGRATIONS_DIR = fileURLToPath(new URL("../../drizzle", import.meta.url));

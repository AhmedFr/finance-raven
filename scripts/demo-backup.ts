import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, resolve } from "node:path";
import { serializeBackup } from "../src/backup/backup";
import { EMPTY_STATEMENTS_DATA } from "../src/data/statements/emptyStatementsData";
import { todayIso } from "../src/domain/dates/dates";
import { buildDemoData } from "../src/store/demo";

const target = process.argv[2];
if (!target) {
  console.error("Usage: pnpm demo-backup <out.json> (relative paths resolve against the directory the command was run from)");
  process.exit(1);
}
const base = process.env.INIT_CWD ?? process.cwd();
const out = isAbsolute(target) ? target : resolve(base, target);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, serializeBackup(buildDemoData(todayIso()), EMPTY_STATEMENTS_DATA, new Date()));
console.log(out);

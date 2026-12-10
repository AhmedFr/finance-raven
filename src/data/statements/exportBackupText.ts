import { serializeBackup } from "../../backup/backup";
import type { AppData } from "../../store/appStore.types";
import { EMPTY_STATEMENTS_DATA } from "./emptyStatementsData";
import { resolveRepository } from "./resolveRepository";
import { isUnavailableError } from "./unavailableError";
import { readContext } from "./store/statementsContext";

export async function exportBackupText(data: AppData, now: Date): Promise<string> {
  const { mode } = readContext();
  try {
    const statements = await (await resolveRepository(mode)).exportAll();
    return serializeBackup(data, statements, now);
  } catch (error) {
    if (mode === "instance" || !isUnavailableError(error)) throw error;
    return serializeBackup(data, EMPTY_STATEMENTS_DATA, now);
  }
}

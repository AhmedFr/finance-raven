import type { Executor } from "../statements/executor.types";
import { readState } from "../state/stateRepository";
import { listAccounts } from "../statements/accountsRepository";
import { listStatements } from "../statements/listRepository";
import { alertSourcesFromState } from "../shared";
import type { AlertSources, NotificationPrefs } from "../shared";

export async function loadSources(db: Executor, today: string, prefs: NotificationPrefs): Promise<AlertSources | null> {
  const document = await readState(db);
  if (document.data === null) return null;
  const [accounts, statements] = await Promise.all([listAccounts(db), listStatements(db)]);
  return alertSourcesFromState({ state: document.data, accounts, statements, today, prefs });
}

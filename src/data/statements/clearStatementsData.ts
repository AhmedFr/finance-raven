import { EMPTY_STATEMENTS_DATA } from "./emptyStatementsData";
import { resolveRepository } from "./resolveRepository";
import { readContext } from "./store/statementsContext";
import { useStatementsStore } from "./statementsStore";

export async function clearStatementsData(): Promise<void> {
  const { mode } = readContext();
  try {
    await (await resolveRepository(mode)).replaceAll(EMPTY_STATEMENTS_DATA);
  } catch (error) {
    if (mode === "instance") throw error;
  }
  useStatementsStore.getState().reset();
}

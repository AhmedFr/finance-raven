import { useStatementsStore } from "../statements/statementsStore";

export function transactionsReady(): boolean {
  return useStatementsStore.getState().status === "ready";
}

export async function ensureTransactionsReady(): Promise<boolean> {
  try {
    await useStatementsStore.getState().ensureLoaded();
  } catch {
    return false;
  }
  return transactionsReady();
}

import { useEffect } from "react";
import { useInstanceStatus } from "../../instance/status/useInstanceStatus";
import { useStatementsStore } from "./statementsStore";
import { INITIAL_STATEMENTS_STATE } from "./store/initialStatementsState";
import type { StatementsStore } from "./statementsStore.types";

export function useStatementsData(): StatementsStore {
  const mode = useInstanceStatus((s) => s.mode);
  const email = useInstanceStatus((s) => s.user?.email ?? "");
  const state = useStatementsStore();
  const ensureLoaded = useStatementsStore((s) => s.ensureLoaded);
  useEffect(() => {
    void ensureLoaded();
  }, [mode, email, ensureLoaded]);
  if (state.loadedFor !== null && state.loadedFor !== `${mode}:${email}`) return { ...state, ...INITIAL_STATEMENTS_STATE };
  return state;
}

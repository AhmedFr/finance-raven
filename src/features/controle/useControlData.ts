import { useMemo } from "react";
import { buildControlPoints } from "../../domain/control";
import { useStatementsData } from "../../data/statements";
import { useLedger } from "../../hooks/useLedger";
import { useToday } from "../../hooks/useToday";
import { useInstanceStatus } from "../../instance/status/useInstanceStatus";
import { useAppStore } from "../../store/appStore";
import type { ControlModel } from "./useControlData.types";

export function useControlData(): ControlModel {
  const today = useToday();
  const mode = useInstanceStatus((s) => s.mode);
  const ledger = useLedger();
  const sources = useAppStore((s) => s.sources);
  const entries = useAppStore((s) => s.entries);
  const paid = useAppStore((s) => s.paid);
  const control = useAppStore((s) => s.control);
  const statements = useStatementsData();
  const { accounts, statements: statementList, transactions, status } = statements;
  const statementsReady = status === "ready";
  const profile = ledger.profile;
  const { declarations, journal } = control;

  const points = useMemo(
    () => buildControlPoints({
      today, ledger, profile, sources, entries, paid, accounts, statements: statementList, transactions, statementsReady, declarations, journal, mode,
    }),
    [today, ledger, profile, sources, entries, paid, accounts, statementList, transactions, statementsReady, declarations, journal, mode],
  );

  return {
    today, mode, ledger, profile, sources, entries, paid, accounts, statements: statementList, transactions, statementsReady, declarations, journal, points,
  };
}

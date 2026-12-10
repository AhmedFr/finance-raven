import { useMemo } from "react";
import { declarationRows } from "../../../../domain/control";
import { useControlData } from "../../useControlData";

export function useDeclarationsModel() {
  const m = useControlData();
  const rows = useMemo(
    () => [...declarationRows(m.ledger, m.declarations, m.today)].sort((a, b) => b.period.startI - a.period.startI || b.period.endI - a.period.endI),
    [m.ledger, m.declarations, m.today],
  );
  return { rows, today: m.today, mode: m.mode, creationDate: m.profile.creationDate };
}

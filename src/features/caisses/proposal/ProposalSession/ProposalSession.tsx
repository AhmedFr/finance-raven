import { useEffect, useMemo } from "react";
import { useLedger } from "../../../../hooks/useLedger";
import { useAppStore } from "../../../../store/appStore";
import { useRates, useStatementsData } from "../../../../data/statements";
import { buildSubject } from "../buildSubject";
import { SplitProposalSheet } from "../SplitProposalSheet";
import type { ProposalSessionProps } from "./ProposalSession.types";

export function ProposalSession({ request, onClose, onDone }: ProposalSessionProps) {
  const data = useStatementsData();
  const { lookup } = useRates();
  const ledger = useLedger();
  const entries = useAppStore((s) => s.entries);
  const caisses = useAppStore((s) => s.caisses);
  const subject = useMemo(
    () => buildSubject({ request, entries, transactions: data.transactions, eurOf: ledger.eurOf, lookup }),
    [request, entries, data.transactions, ledger, lookup],
  );
  const missing = data.status === "ready" && !subject;
  useEffect(() => {
    if (missing) onClose();
  }, [missing, onClose]);
  if (data.status !== "ready" || !subject) return null;
  return <SplitProposalSheet key={JSON.stringify(request)} subject={subject} caisses={caisses} accounts={data.accounts} onClose={onClose} onDone={onDone} />;
}

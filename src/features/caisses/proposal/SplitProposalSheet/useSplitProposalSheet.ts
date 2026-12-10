import { useMemo, useState } from "react";
import { fromCents, toCents } from "../../../../domain/caisses";
import { useAppStore } from "../../../../store/appStore";
import { allocationsFromLines } from "../allocationsFromLines";
import { buildReceiptProposal } from "../buildReceiptProposal";
import { buildTaxProposal } from "../buildTaxProposal";
import { parseAmount } from "../parseAmount";
import { proposalTransfers } from "../proposalTransfers";
import type { SplitProposalSheetProps } from "./SplitProposalSheet.types";
import { INVALID_AMOUNTS, SHEET_TEXTS } from "./SplitProposalSheet.constants";

export function useSplitProposalSheet({ subject, caisses, accounts, onClose, onDone }: SplitProposalSheetProps) {
  const proposal = useMemo(
    () => (subject.request.kind === "receipt" ? buildReceiptProposal(subject.amount, caisses) : buildTaxProposal(subject.amount, caisses)),
    [subject, caisses],
  );
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(proposal.map((line) => [line.envelopeId, line.amount.toFixed(2)])),
  );
  const [accountId, setAccountId] = useState(() => accounts.find((a) => a.scope === "pro")?.id ?? "");
  const [error, setError] = useState<string | null>(null);

  const lines = proposal.map((line) => ({ ...line, value: values[line.envelopeId] ?? "", parsed: parseAmount(values[line.envelopeId] ?? "") }));
  const amountLines = lines.map((line) => ({ envelopeId: line.envelopeId, amount: line.parsed ?? 0 }));
  const effectiveAccountId = subject.fixedAccountId ?? (accountId || null);
  const transfers = proposalTransfers(subject, amountLines, caisses, effectiveAccountId);
  const unallocated = fromCents(toCents(subject.amount) - amountLines.reduce((sum, line) => sum + toCents(line.amount), 0));

  const setValue = (envelopeId: string, value: string) => {
    setValues((current) => ({ ...current, [envelopeId]: value }));
    setError(null);
  };

  const validate = () => {
    if (lines.some((line) => line.parsed === null)) {
      setError(INVALID_AMOUNTS);
      return;
    }
    useAppStore.getState().addAllocations(allocationsFromLines(subject, amountLines));
    onDone(SHEET_TEXTS[subject.request.kind].done);
    onClose();
  };

  return {
    lines, setValue, accountId, setAccountId, showAccountSelect: subject.fixedAccountId === null && subject.request.kind === "receipt",
    transfers, unallocated, error, validate,
    accountLabel: (id: string) => accounts.find((a) => a.id === id)?.label ?? "",
    accounts,
  };
}

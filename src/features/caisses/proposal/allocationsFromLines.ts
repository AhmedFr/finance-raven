import type { AllocationInput } from "../../../store/appStore.types";
import type { ProposalSubject } from "./proposal.types";

interface AmountLine {
  envelopeId: string;
  amount: number;
}

export function allocationsFromLines(subject: ProposalSubject, lines: AmountLine[]): AllocationInput[] {
  const { request, date, entryId } = subject;
  return lines
    .filter((line) => line.amount !== 0)
    .map((line) =>
      request.kind === "receipt"
        ? {
            envelopeId: line.envelopeId,
            date,
            amount: line.amount,
            origin: "split" as const,
            transactionId: request.transactionId,
            entryId,
            taxPaymentRef: null,
          }
        : {
            envelopeId: line.envelopeId,
            date,
            amount: -line.amount,
            origin: "tax_payment" as const,
            transactionId: request.transactionId,
            entryId: null,
            taxPaymentRef: request.ref,
          },
    );
}

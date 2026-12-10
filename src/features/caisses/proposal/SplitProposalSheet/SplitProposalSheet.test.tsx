import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "../../../../store/appStore";
import type { AllocationInput } from "../../../../store/appStore.types";
import { ACCOUNTS, CAISSES } from "../proposal.fixtures";
import type { ProposalSubject } from "../proposal.types";
import { SplitProposalSheet } from "./SplitProposalSheet";

const receipt: ProposalSubject = { request: { kind: "receipt", entryId: "e1", transactionId: "t1" }, label: "Mission novembre", date: "2026-11-06", amount: 3000, fixedAccountId: "wise", entryId: "e1" };
const tax: ProposalSubject = { request: { kind: "tax_payment", transactionId: "t2", ref: "urssaf:2026-Q3" }, label: "URSSAF", date: "2026-11-20", amount: 1234, fixedAccountId: "wise", entryId: null };

function setup(subject: ProposalSubject) {
  const addAllocations = vi.fn((_inputs: AllocationInput[]) => []);
  useAppStore.setState({ addAllocations } as never);
  const onClose = vi.fn();
  const onDone = vi.fn();
  render(<SplitProposalSheet subject={subject} caisses={CAISSES} accounts={ACCOUNTS} onClose={onClose} onDone={onDone} />);
  return { addAllocations, onClose, onDone };
}

afterEach(() => vi.restoreAllMocks());

describe("SplitProposalSheet", () => {
  it("proposes the split of a receipt with transfers", () => {
    setup(receipt);
    expect(screen.getByRole("dialog", { name: "Répartir cet encaissement" })).toBeInTheDocument();
    const lines = screen.getAllByTestId("split-line");
    expect(lines).toHaveLength(5);
    expect(screen.getByLabelText("Montant pour Précaution")).toHaveValue("500.00");
    expect(screen.getByLabelText("Montant pour Projets")).toHaveValue("750.00");
    expect(within(screen.getByTestId("split-unallocated")).getByText(/0,00/)).toBeInTheDocument();
    expect(screen.getAllByTestId("transfer-line")).toHaveLength(2);
    expect(screen.queryByLabelText("Compte qui a reçu l'argent")).toBeNull();
  });
  it("recomputes the unallocated amount when a line is edited", async () => {
    setup(receipt);
    const input = screen.getByLabelText("Montant pour Projets");
    await userEvent.clear(input);
    await userEvent.type(input, "250");
    expect(within(screen.getByTestId("split-unallocated")).getByText(/500,00/)).toBeInTheDocument();
  });
  it("records the allocations with origin, ids and date", async () => {
    const { addAllocations, onClose, onDone } = setup(receipt);
    await userEvent.click(screen.getByRole("button", { name: "Valider la répartition" }));
    expect(addAllocations).toHaveBeenCalledWith([
      { envelopeId: "res", date: "2026-11-06", amount: 750, origin: "split", transactionId: "t1", entryId: "e1", taxPaymentRef: null },
      { envelopeId: "vie", date: "2026-11-06", amount: 1000, origin: "split", transactionId: "t1", entryId: "e1", taxPaymentRef: null },
      { envelopeId: "pre", date: "2026-11-06", amount: 500, origin: "split", transactionId: "t1", entryId: "e1", taxPaymentRef: null },
      { envelopeId: "pro", date: "2026-11-06", amount: 750, origin: "split", transactionId: "t1", entryId: "e1", taxPaymentRef: null },
    ]);
    expect(onDone).toHaveBeenCalledWith("Répartition enregistrée");
    expect(onClose).toHaveBeenCalled();
  });
  it("blocks validation on an invalid amount", async () => {
    const { addAllocations } = setup(receipt);
    const input = screen.getByLabelText("Montant pour Projets");
    await userEvent.clear(input);
    await userEvent.type(input, "-5");
    await userEvent.click(screen.getByRole("button", { name: "Valider la répartition" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Indique des montants valides.");
    expect(addAllocations).not.toHaveBeenCalled();
  });
  it("refuses to record when every amount is 0", async () => {
    const { addAllocations, onClose, onDone } = setup({ ...tax, amount: 0 });
    await userEvent.click(screen.getByRole("button", { name: "Valider la sortie" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Indique au moins un montant.");
    expect(addAllocations).not.toHaveBeenCalled();
    expect(onDone).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
  it("records only once on a second click", async () => {
    const { addAllocations } = setup(receipt);
    const button = screen.getByRole("button", { name: "Valider la répartition" });
    await userEvent.click(button);
    await userEvent.click(button);
    expect(addAllocations).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
  });
  it("closes on Plus tard without recording", async () => {
    const { addAllocations, onClose } = setup(receipt);
    await userEvent.click(screen.getByRole("button", { name: "Plus tard" }));
    expect(onClose).toHaveBeenCalled();
    expect(addAllocations).not.toHaveBeenCalled();
  });
  it("asks for the receiving account when there is no transaction", async () => {
    const { addAllocations } = setup({ ...receipt, request: { kind: "receipt", entryId: "e1", transactionId: null }, fixedAccountId: null });
    expect(screen.getByLabelText("Compte qui a reçu l'argent")).toHaveValue("wise");
    await userEvent.selectOptions(screen.getByLabelText("Compte qui a reçu l'argent"), "");
    expect(screen.getByText("Aucun virement : l'argent reste sur le compte.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Valider la répartition" }));
    expect(addAllocations.mock.calls[0]?.[0]?.[0]).toMatchObject({ transactionId: null, entryId: "e1" });
  });
  it("records a tax payment as a negative allocation", async () => {
    const { addAllocations, onDone } = setup(tax);
    expect(screen.getByRole("dialog", { name: "Sortie de la réserve fiscale" })).toBeInTheDocument();
    expect(screen.getByLabelText("Montant pour Réserve fiscale")).toHaveValue("1234.00");
    expect(screen.queryByTestId("split-unallocated")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Valider la sortie" }));
    expect(addAllocations).toHaveBeenCalledWith([
      { envelopeId: "res", date: "2026-11-20", amount: -1234, origin: "tax_payment", transactionId: "t2", entryId: null, taxPaymentRef: "urssaf:2026-Q3" },
    ]);
    expect(onDone).toHaveBeenCalledWith("Sortie enregistrée");
  });
});

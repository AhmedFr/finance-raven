import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { listPeriods } from "../../../../domain/urssaf/urssaf";
import { createLedger } from "../../../../domain/ledger/ledger";
import { makeProfile } from "../../../../domain/testing/fixtures";
import { useAppStore } from "../../../../store/appStore";
import { CONTROLE_NOW, RECEIVED, seedControle } from "../../testing/controleFixtures";
import { DeclarationsScreen } from "./DeclarationsScreen";

const periods = listPeriods(createLedger(makeProfile({ creationDate: "2026-06-15" }), RECEIVED));
const octoberKey = periods.find((p) => p.ca === 2400)?.key ?? "";

const renderScreen = () => render(<MemoryRouter><DeclarationsScreen /></MemoryRouter>);
const octoberCard = () => screen.getAllByTestId("declaration-card").find((c) => within(c).queryByText("CA calculé") && /oct\./.test(c.getAttribute("aria-label") ?? "")) as HTMLElement;

beforeEach(() => vi.useFakeTimers({ toFake: ["Date"], now: CONTROLE_NOW }));
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe("DeclarationsScreen", () => {
  it("shows one card per period, newest first, with the difference", () => {
    seedControle({
      declarations: [{ id: "d1", periodKey: octoberKey, declaredCa: 2450, declaredContributions: null, filedOn: "2026-11-20", proof: { kind: "reference", text: "Accusé 42" } }],
    });
    renderScreen();
    const cards = screen.getAllByTestId("declaration-card");
    expect(cards).toHaveLength(periods.length);
    expect(cards[0].getAttribute("aria-label")).toMatch(/nov\./);
    expect(within(octoberCard()).getByTestId("declaration-diff")).toHaveTextContent("+50,00");
    expect(within(octoberCard()).getByText("À vérifier")).toBeInTheDocument();
    expect(within(octoberCard()).getByTestId("declaration-proof")).toHaveTextContent("Référence : Accusé 42");
  });

  it("records a declaration with a reference proof", async () => {
    seedControle();
    renderScreen();
    await userEvent.click(within(octoberCard()).getByRole("button", { name: "Déclarer" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Référence" }));
    await userEvent.type(within(dialog).getByLabelText("Numéro ou texte de référence"), "Accusé 7");
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(useAppStore.getState().control.declarations).toHaveLength(1));
    const saved = useAppStore.getState().control.declarations[0];
    expect(saved).toMatchObject({ periodKey: octoberKey, declaredCa: 2400, proof: { kind: "reference", text: "Accusé 7" } });
    expect(await screen.findByText("Déclaration enregistrée")).toBeInTheDocument();
    expect(useAppStore.getState().control.journal.events.some((e) => e.kind === "declaration_saved")).toBe(true);
  });

  it("keeps only the name and the sha256 of a file proof in local mode", async () => {
    seedControle();
    renderScreen();
    await userEvent.click(within(octoberCard()).getByRole("button", { name: "Déclarer" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Fichier" }));
    await userEvent.upload(within(dialog).getByLabelText("Fichier de preuve"), new File(["accuse"], "accuse.pdf", { type: "application/pdf" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(useAppStore.getState().control.declarations).toHaveLength(1));
    const proof = useAppStore.getState().control.declarations[0].proof;
    expect(proof).toMatchObject({ kind: "file", fileName: "accuse.pdf", mime: "application/pdf", size: 6, stored: false });
    expect(proof?.kind === "file" && proof.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects an empty reference and a missing file", async () => {
    seedControle();
    renderScreen();
    await userEvent.click(within(octoberCard()).getByRole("button", { name: "Déclarer" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Référence" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Indique la référence de la preuve.");
    await userEvent.click(within(dialog).getByRole("radio", { name: "Fichier" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Enregistrer" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Choisis un fichier.");
    expect(useAppStore.getState().control.declarations).toHaveLength(0);
  });

  it("deletes a declaration after confirmation", async () => {
    seedControle({ declarations: [{ id: "d1", periodKey: octoberKey, declaredCa: 2400, declaredContributions: null, filedOn: "2026-11-20", proof: null }] });
    renderScreen();
    await userEvent.click(within(octoberCard()).getByRole("button", { name: "Modifier" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(within(dialog).getByRole("button", { name: "Supprimer" }));
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmer la suppression" }));
    await waitFor(() => expect(useAppStore.getState().control.declarations).toHaveLength(0));
  });
});

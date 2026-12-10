import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useStatementsStore } from "../../../../data/statements";
import { account } from "../../../../data/statements/testing/statementsFixtures";
import autre from "../../../../../fixtures/releves/autre-banque-2026-11.csv?raw";
import wise from "../../../../../fixtures/releves/wise-eur-2026-11.csv?raw";
import { seedStatements } from "../../testing/seedStatements";
import { ImportScreen } from "./ImportScreen";

const renderScreen = () => render(<MemoryRouter><ImportScreen /></MemoryRouter>);
const upload = (text: string, name: string) =>
  userEvent.upload(screen.getByTestId("statement-file-input"), new File([text], name, { type: "text/csv" }));

beforeEach(() => seedStatements());

describe("ImportScreen", () => {
  it("lists the supported formats with the unverified pill", () => {
    renderScreen();
    expect(screen.getByText("Choisis un fichier ou dépose-le ici")).toBeInTheDocument();
    expect(screen.getAllByText("Format à confirmer").length).toBeGreaterThan(0);
  });

  it("reads a known file, previews it, then imports into a new account", async () => {
    renderScreen();
    await upload(wise, "wise-eur-2026-11.csv");
    expect(await screen.findByTestId("reader-detected")).toHaveTextContent("Format reconnu : Wise");
    expect(screen.getByTestId("reader-unverified")).toBeInTheDocument();
    expect(screen.getByTestId("import-account")).toHaveValue("__new");
    expect(screen.getByLabelText("Nom du compte")).toHaveValue("Wise EUR");
    expect(screen.getByLabelText("Usage")).toHaveValue("perso");
    expect(screen.getByTestId("preview-new")).toHaveTextContent("4 nouvelles transactions");
    expect(screen.getByTestId("preview-duplicates")).toHaveTextContent("0 déjà importées");
    await userEvent.selectOptions(screen.getByLabelText("Usage"), "Pro");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer l'import" }));
    const summary = await screen.findByTestId("import-summary");
    expect(summary).toHaveTextContent("4 transactions ajoutées");
    const { saveAccount, commitImport } = useStatementsStore.getState();
    expect(saveAccount).toHaveBeenCalledWith(expect.objectContaining({ bank: "Wise", label: "Wise EUR", scope: "pro", currency: "EUR" }));
    const [plan, file] = vi.mocked(commitImport).mock.calls[0];
    expect(plan.statement.fileName).toBe("wise-eur-2026-11.csv");
    expect(plan.statement.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(file?.mime).toBe("text/csv");
    expect(file?.bytes.length).toBeGreaterThan(0);
    await userEvent.click(within(summary).getByRole("button", { name: "Importer un autre relevé" }));
    expect(screen.getByTestId("statement-file-input")).toBeInTheDocument();
  });

  it("preselects an existing account of the same bank and does not create one", async () => {
    seedStatements({ accounts: [account()] });
    renderScreen();
    await upload(wise, "wise-eur-2026-11.csv");
    await screen.findByTestId("reader-detected");
    expect(screen.getByTestId("import-account")).toHaveValue("a1");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer l'import" }));
    await screen.findByTestId("import-summary");
    expect(useStatementsStore.getState().saveAccount).not.toHaveBeenCalled();
  });

  it("asks for a column mapping on an unknown file and saves it once read", async () => {
    renderScreen();
    await upload(autre, "autre-banque-2026-11.csv");
    expect(await screen.findByRole("heading", { name: "Format inconnu" })).toBeInTheDocument();
    expect(screen.getByTestId("column-mapping")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Banque"), "Autre banque");
    await userEvent.click(screen.getByRole("button", { name: "Lire le fichier" }));
    await waitFor(() => expect(screen.getByTestId("import-preview")).toBeInTheDocument());
    expect(useStatementsStore.getState().saveMapping).toHaveBeenCalledWith(expect.objectContaining({ bank: "Autre banque" }));
    expect(screen.getByTestId("reader-detected")).toBeInTheDocument();
  });

  it("shows a read error and stays on the drop zone", async () => {
    renderScreen();
    await upload("", "vide.csv");
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByTestId("statement-file-input")).toBeInTheDocument();
  });

  it("calls ensureRates for the file period in instance mode", async () => {
    seedStatements({ repositoryKind: "instance" });
    renderScreen();
    await upload(wise, "wise-eur-2026-11.csv");
    await screen.findByTestId("import-preview");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer l'import" }));
    await screen.findByTestId("import-summary");
    expect(useStatementsStore.getState().ensureRates).toHaveBeenCalledWith("2026-11-03", "2026-11-25");
  });

  it("imports with the fallback rates when ensureRates fails", async () => {
    seedStatements({ repositoryKind: "instance" }, { ensureRates: vi.fn().mockRejectedValue(new Error("ecb down")) });
    renderScreen();
    await upload(wise, "wise-eur-2026-11.csv");
    await screen.findByTestId("import-preview");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer l'import" }));
    expect(await screen.findByTestId("import-summary")).toHaveTextContent("4 transactions ajoutées");
    expect(useStatementsStore.getState().commitImport).toHaveBeenCalledOnce();
  });

  it("keeps the preview cards visible while committing", async () => {
    let release: (v: { inserted: number; skipped: number }) => void = () => undefined;
    seedStatements({}, { commitImport: vi.fn(() => new Promise<{ inserted: number; skipped: number }>((resolve) => { release = resolve; })) });
    renderScreen();
    await upload(wise, "wise-eur-2026-11.csv");
    await screen.findByTestId("import-preview");
    await userEvent.click(screen.getByRole("button", { name: "Confirmer l'import" }));
    expect(await screen.findByRole("button", { name: "Import en cours" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Annuler" })).toBeDisabled();
    expect(screen.getByTestId("import-preview")).toBeInTheDocument();
    release({ inserted: 4, skipped: 0 });
    await screen.findByTestId("import-summary");
  });

  it("cancels back to the drop zone", async () => {
    renderScreen();
    await upload(wise, "wise-eur-2026-11.csv");
    await userEvent.click(await screen.findByRole("button", { name: "Annuler" }));
    expect(screen.getByTestId("statement-file-input")).toBeInTheDocument();
  });
});


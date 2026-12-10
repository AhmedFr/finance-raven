import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { serializeBackup } from "../../../backup/backup";
import { EMPTY_STATEMENTS_DATA } from "../../../data/statements/emptyStatementsData";
import { account, transaction } from "../../../data/statements/testing/statementsFixtures";
import { useStatementsStore } from "../../../data/statements/statementsStore";
import { makeEntry, makeProfile } from "../../../domain/testing/fixtures";
import { useAppStore } from "../../../store/appStore";
import { defaultPatrimoine } from "../../../domain/assets";
import { defaultCaisses } from "../../../domain/caisses";
import { defaultBudget } from "../../../domain/budget";
import { defaultGuide } from "../../../domain/guide";
import { defaultControl } from "../../../domain/control";
import { defaultBascule, defaultExpenses, initialState } from "../../../store/defaults";
import { instanceModule, resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { ImportBackupButton } from "./ImportBackupButton";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

const replaceAll = vi.fn();
const reload = vi.fn();

vi.mock("../../../data/statements/resolveRepository", () => ({
  resolveRepository: async () => ({ kind: "local", replaceAll, listAccounts: async () => [], listStatements: async () => [], listTransactions: async () => [], listBalances: async () => [], listMappings: async () => [] }),
}));

const file = (text: string) => new File([text], "backup.json", { type: "application/json" });

beforeEach(() => {
  replaceAll.mockReset();
  reload.mockReset();
  useStatementsStore.setState({ reload });
  resetInstanceMock();
  setStatus({ mode: "local" });
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true, entries: [makeEntry()] });
});

const backupText = () => serializeBackup({
  profile: makeProfile(),
  sources: [{ id: "s1", name: "A", currency: "EUR", zone: "FR" }],
  entries: [makeEntry({ sourceId: "s1" })],
  paid: { urssaf: {}, ir: {}, cfe: {} },
  bascule: defaultBascule(),
  expenses: defaultExpenses(), caisses: defaultCaisses(), patrimoine: defaultPatrimoine(), budget: defaultBudget(), control: defaultControl(), guide: defaultGuide(),
}, EMPTY_STATEMENTS_DATA, new Date());

describe("ImportBackupButton", () => {
  it("shows an error and keeps current data for a bad file", async () => {
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file("pas du json"));
    expect(await screen.findByRole("alert")).toHaveTextContent("JSON valide");
    expect(useAppStore.getState().entries).toHaveLength(1);
  });

  it("replaces data after confirmation", async () => {
    const onImported = vi.fn();
    const text = serializeBackup({
      profile: makeProfile(),
      sources: [{ id: "s1", name: "A", currency: "EUR", zone: "FR" }],
      entries: [makeEntry({ sourceId: "s1" }), makeEntry({ sourceId: "s1" })],
      paid: { urssaf: {}, ir: {}, cfe: {} },
      bascule: defaultBascule(),
      expenses: defaultExpenses(), caisses: defaultCaisses(), patrimoine: defaultPatrimoine(), budget: defaultBudget(), control: defaultControl(), guide: defaultGuide(),
    }, EMPTY_STATEMENTS_DATA, new Date());
    render(<ImportBackupButton onImported={onImported} />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(text));
    expect(await screen.findByText(/2 encaissements et 1 source/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remplacer" }));
    expect(useAppStore.getState().entries).toHaveLength(2);
    expect(onImported).toHaveBeenCalledOnce();
  });

  it("sends the raw text to the instance in instance mode", async () => {
    setStatus({ mode: "instance" });
    instanceModule.importBackupToInstance.mockResolvedValue(undefined);
    const text = backupText();
    const onImported = vi.fn();
    render(<ImportBackupButton onImported={onImported} />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(text));
    expect(await screen.findByText(/Remplacer les données de ton instance \?/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remplacer" }));
    expect(instanceModule.importBackupToInstance).toHaveBeenCalledWith(text);
    expect(onImported).toHaveBeenCalledOnce();
    expect(useAppStore.getState().entries).toHaveLength(1);
  });

  it("shows an offline message when the instance import fails on the network", async () => {
    setStatus({ mode: "instance" });
    instanceModule.importBackupToInstance.mockRejectedValue(Object.assign(new Error("x"), { status: 0, code: "network", isApiError: true }));
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(backupText()));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Hors ligne : import impossible.");
  });

  it("replaces the local statements data when the backup carries statements", async () => {
    const statements = { ...EMPTY_STATEMENTS_DATA, accounts: [account()], transactions: [transaction()] };
    const text = serializeBackup({
      profile: makeProfile(), sources: [], entries: [], paid: { urssaf: {}, ir: {}, cfe: {} }, bascule: defaultBascule(), expenses: defaultExpenses(), caisses: defaultCaisses(), patrimoine: defaultPatrimoine(), budget: defaultBudget(), control: defaultControl(), guide: defaultGuide(),
    }, statements, new Date());
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(text));
    expect(await screen.findByText(/1 transaction\./)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remplacer" }));
    expect(replaceAll).toHaveBeenCalledWith(statements);
    expect(reload).toHaveBeenCalledOnce();
  });

  it("leaves the local statements data untouched for a backup without statements", async () => {
    const text = JSON.stringify({ app: "finance-raven", version: 3, exportedAt: "x", data: JSON.parse(backupText()).data });
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(text));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(replaceAll).not.toHaveBeenCalled();
  });

  it("keeps the current budget when a v3 backup has none and statements are not replaced", async () => {
    useAppStore.setState({ budget: { ...defaultBudget(), totalTarget: 640 } });
    const data = JSON.parse(backupText()).data;
    delete data.budget;
    delete data.statements;
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(JSON.stringify({ app: "finance-raven", version: 3, exportedAt: "x", data })));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(useAppStore.getState().budget.totalTarget).toBe(640);
  });

  it("keeps the local assets when a v6 backup predates them", async () => {
    const local = { assets: [{ id: "a1", label: "Voiture", kind: "vehicule" as const, valueHistory: [{ id: "v1", date: "2026-12-01", amount: 8000 }] }] };
    useAppStore.setState({ patrimoine: local });
    const data = JSON.parse(backupText()).data;
    delete data.patrimoine;
    delete data.control;
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(JSON.stringify({ app: "finance-raven", version: 6, exportedAt: "x", data })));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(useAppStore.getState().patrimoine).toEqual(local);
  });

  it("replaces the local assets with those of a v7 or later backup", async () => {
    useAppStore.setState({ patrimoine: { assets: [{ id: "a1", label: "Voiture", kind: "vehicule" as const, valueHistory: [] }] } });
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(backupText()));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(useAppStore.getState().patrimoine).toEqual(defaultPatrimoine());
  });

  it("gives the default budget to a v4 backup that replaces the statements", async () => {
    useAppStore.setState({ budget: { ...defaultBudget(), totalTarget: 640 } });
    const data = JSON.parse(backupText()).data;
    delete data.budget;
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(JSON.stringify({ app: "finance-raven", version: 4, exportedAt: "x", data })));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(useAppStore.getState().budget.totalTarget).toBeNull();
  });

  it("reloads the statements after an instance import", async () => {
    setStatus({ mode: "instance" });
    instanceModule.importBackupToInstance.mockResolvedValue(undefined);
    render(<ImportBackupButton />);
    await userEvent.upload(screen.getByLabelText("Importer une sauvegarde"), file(backupText()));
    await userEvent.click(await screen.findByRole("button", { name: "Remplacer" }));
    expect(reload).toHaveBeenCalledOnce();
  });
});

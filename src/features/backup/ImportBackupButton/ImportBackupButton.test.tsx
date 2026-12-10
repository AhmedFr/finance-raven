import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { serializeBackup } from "../../../backup/backup";
import { makeEntry, makeProfile } from "../../../domain/testing/fixtures";
import { useAppStore } from "../../../store/appStore";
import { defaultBascule, defaultExpenses, initialState } from "../../../store/defaults";
import { instanceModule, resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { ImportBackupButton } from "./ImportBackupButton";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

const file = (text: string) => new File([text], "backup.json", { type: "application/json" });

beforeEach(() => {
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
  expenses: defaultExpenses(),
}, new Date());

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
      expenses: defaultExpenses(),
    }, new Date());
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
});

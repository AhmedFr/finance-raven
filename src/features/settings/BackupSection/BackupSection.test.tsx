import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EMPTY_STATEMENTS_DATA } from "../../../data/statements/emptyStatementsData";
import { account } from "../../../data/statements/testing/statementsFixtures";
import { saveFile } from "../../../lib/download";
import { makeEntry } from "../../../domain/testing/fixtures";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { BACKUP_VERSION } from "../../../backup/backup.constants";
import { BackupSection } from "./BackupSection";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

vi.mock("../../../lib/download", () => ({ saveFile: vi.fn() }));

const exportAll = vi.fn();
vi.mock("../../../data/statements/resolveRepository", () => ({ resolveRepository: async () => ({ exportAll }) }));

const saveFileMock = vi.mocked(saveFile);

beforeEach(() => {
  resetInstanceMock();
  setStatus({ mode: "local" });
  saveFileMock.mockReset();
  exportAll.mockReset();
  exportAll.mockResolvedValue(EMPTY_STATEMENTS_DATA);
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true, entries: [makeEntry()] });
});

describe("BackupSection export", () => {
  it("records the export when the file was saved", async () => {
    saveFileMock.mockResolvedValue(true);
    render(<BackupSection />);
    await userEvent.click(screen.getByRole("button", { name: "Exporter (JSON)" }));
    await waitFor(() => expect(useAppStore.getState().lastExportAt).not.toBeNull());
    const [filename, text] = saveFileMock.mock.calls[0];
    expect(filename).toMatch(/^finance-raven-\d{4}-\d{2}-\d{2}\.json$/);
    expect(JSON.parse(text).app).toBe("finance-raven");
  });

  it("does not record an export the user cancelled", async () => {
    saveFileMock.mockResolvedValue(false);
    render(<BackupSection />);
    await userEvent.click(screen.getByRole("button", { name: "Exporter (JSON)" }));
    await waitFor(() => expect(saveFileMock).toHaveBeenCalledTimes(1));
    await new Promise((r) => setTimeout(r, 0));
    expect(useAppStore.getState().lastExportAt).toBeNull();
  });
});

describe("BackupSection statements", () => {
  it("writes the current version with the statements read from the repository", async () => {
    exportAll.mockResolvedValue({ ...EMPTY_STATEMENTS_DATA, accounts: [account()] });
    saveFileMock.mockResolvedValue(true);
    render(<BackupSection />);
    await userEvent.click(screen.getByRole("button", { name: "Exporter (JSON)" }));
    await waitFor(() => expect(saveFileMock).toHaveBeenCalled());
    const json = JSON.parse(saveFileMock.mock.calls[0][1]);
    expect(json.version).toBe(BACKUP_VERSION);
    expect(json.data.statements.accounts).toEqual([account()]);
  });

  it("shows an error and saves nothing when the instance statements cannot be read", async () => {
    setStatus({ mode: "instance" });
    const { instanceStatusStore } = await import("../../../instance/status/instanceStatus.store");
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    exportAll.mockRejectedValue(new Error("offline"));
    render(<BackupSection />);
    await userEvent.click(screen.getByRole("button", { name: "Exporter (JSON)" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("L'export a échoué");
    expect(saveFileMock).not.toHaveBeenCalled();
    instanceStatusStore.setState({ mode: "local", user: null });
  });
});

describe("BackupSection lede", () => {
  it("is mode aware", () => {
    const { unmount } = render(<BackupSection />);
    expect(screen.getByText(/uniquement dans ce navigateur/)).toBeInTheDocument();
    unmount();
    setStatus({ mode: "instance" });
    render(<BackupSection />);
    expect(screen.getByText(/Tes données sont sur ton instance/)).toBeInTheDocument();
  });
});

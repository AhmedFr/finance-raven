import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createLedger } from "../../../domain/ledger/ledger";
import { LEDGER_HEADERS } from "../../../domain/control";
import { makeEntry, makeProfile } from "../../../domain/testing/fixtures";
import { PRO_ACCOUNT } from "../testing/controleFixtures";
import { LedgerSection } from "./LedgerSection";

const saveFile = vi.hoisted(() => vi.fn().mockResolvedValue(true));
vi.mock("../../../lib/download", () => ({ saveFile }));

const profile = makeProfile();
const entries = [
  makeEntry({ id: "a", date: "2025-12-05", label: "Mission 2025", amount: 1000, zone: "FR" }),
  makeEntry({ id: "b", date: "2026-02-05", label: "Mission 2026", amount: 2000, zone: "FR" }),
  makeEntry({ id: "c", date: "2026-03-05", label: "Prévu", amount: 500, zone: "FR", status: "prevu" }),
];
const props = { ledger: createLedger(profile, entries), entries, sources: [{ id: "s1", name: "Client Nord", currency: "EUR" as const, zone: "FR" as const }], accounts: [PRO_ACCOUNT], transactions: [] };

afterEach(() => { cleanup(); saveFile.mockClear(); });

describe("LedgerSection", () => {
  it("downloads every year as a CSV starting with the legal headers", async () => {
    render(<LedgerSection {...props} />);
    expect(screen.getByTestId("ledger-count")).toHaveTextContent("2 lignes");
    await userEvent.click(screen.getByRole("button", { name: "Télécharger le livre des recettes" }));
    expect(saveFile).toHaveBeenCalledTimes(1);
    const [name, content, type] = saveFile.mock.calls[0];
    expect(name).toBe("livre-des-recettes-tout.csv");
    expect(type).toBe("text/csv");
    expect(String(content).replace("﻿", "").split("\r\n")[0]).toBe(LEDGER_HEADERS.join(";"));
    expect(String(content)).not.toContain("Prévu");
  });

  it("filters by year and names the file after it", async () => {
    render(<LedgerSection {...props} />);
    await userEvent.selectOptions(screen.getByLabelText("Année"), "2026");
    expect(screen.getByTestId("ledger-count")).toHaveTextContent("1 ligne");
    await userEvent.click(screen.getByRole("button", { name: "Télécharger le livre des recettes" }));
    expect(saveFile.mock.calls[0][0]).toBe("livre-des-recettes-2026.csv");
    expect(String(saveFile.mock.calls[0][1])).not.toContain("Mission 2025");
  });

  it("shows an alert when the download fails", async () => {
    saveFile.mockRejectedValueOnce(new Error("boom"));
    render(<LedgerSection {...props} />);
    await userEvent.click(screen.getByRole("button", { name: "Télécharger le livre des recettes" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Le téléchargement a échoué");
  });
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ReadyFile } from "../flow/importFlow.types";
import { BulkFilesList } from "./BulkFilesList";

const makeFile = (name: string, sha256: string, readerId: "lcl-pdf" | "wise"): ReadyFile => ({
  file: { name, bytes: new Uint8Array([1]), sha256, mime: readerId === "lcl-pdf" ? "application/pdf" : "text/csv" },
  result: {
    ok: true,
    readerId,
    bank: readerId === "lcl-pdf" ? "LCL" : "Wise",
    rows: [{ date: "2026-10-05", amount: -10, currency: "EUR", rawLabel: "Test", counterparty: null, balanceAfter: null }],
    endBalances: {},
    periodStart: "2026-10-03",
    periodEnd: "2026-11-02",
    warnings: [],
  },
});

describe("BulkFilesList", () => {
  it("lists ready files, shows unverified pill only for unverified readers, and removes a file", async () => {
    const onRemove = vi.fn();
    render(
      <BulkFilesList
        files={[makeFile("lcl-oct.pdf", "a".repeat(64), "lcl-pdf"), makeFile("wise-oct.csv", "b".repeat(64), "wise")]}
        failedFiles={[{ fileName: "autre.pdf", message: "Format PDF non pris en charge." }]}
        onRemove={onRemove}
      />,
    );
    expect(screen.getByText("2 relevés prêts à importer")).toBeInTheDocument();
    expect(screen.getByText("lcl-oct.pdf")).toBeInTheDocument();
    expect(screen.getByText("wise-oct.csv")).toBeInTheDocument();
    expect(screen.getAllByText("Format à confirmer")).toHaveLength(1);
    expect(screen.getByTestId("bulk-failed-files")).toHaveTextContent("autre.pdf : Format PDF non pris en charge.");
    await userEvent.click(screen.getByRole("button", { name: "Retirer lcl-oct.pdf" }));
    expect(onRemove).toHaveBeenCalledWith("a".repeat(64));
  });
});

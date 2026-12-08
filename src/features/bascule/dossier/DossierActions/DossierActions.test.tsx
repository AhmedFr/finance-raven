import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DossierActions } from "./DossierActions";

describe("DossierActions", () => {
  it("triggers print and zip download", async () => {
    const onPrint = vi.fn();
    const onDownloadZip = vi.fn();
    render(<DossierActions onPrint={onPrint} onDownloadZip={onDownloadZip} />);
    await userEvent.click(screen.getByRole("button", { name: "Imprimer ou enregistrer en PDF" }));
    await userEvent.click(screen.getByRole("button", { name: "Télécharger les CSV (zip)" }));
    expect(onPrint).toHaveBeenCalledTimes(1);
    expect(onDownloadZip).toHaveBeenCalledTimes(1);
  });

  it("disables the zip button while busy", () => {
    render(<DossierActions onPrint={vi.fn()} onDownloadZip={vi.fn()} busy />);
    expect(screen.getByRole("button", { name: "Télécharger les CSV (zip)" })).toBeDisabled();
  });
});

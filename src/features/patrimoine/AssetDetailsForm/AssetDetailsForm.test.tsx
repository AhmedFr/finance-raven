import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetDetailsForm } from "./AssetDetailsForm";

describe("AssetDetailsForm", () => {
  it("saves a renamed asset with another kind", () => {
    const onSave = vi.fn();
    render(<AssetDetailsForm asset={ASSET_FIXTURE} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Scooter" } });
    fireEvent.change(screen.getByLabelText("Type"), { target: { value: "autre" } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(onSave).toHaveBeenCalledWith({ label: "Scooter", kind: "autre" });
  });

  it("refuses an empty name", () => {
    const onSave = vi.fn();
    render(<AssetDetailsForm asset={ASSET_FIXTURE} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: " " } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });
});

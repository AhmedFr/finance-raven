import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetEditPanel } from "./AssetEditPanel";

const current = () => useAppStore.getState().patrimoine.assets[0];

function Harness({ onNotify, onDeleted }: { onNotify: (m: string) => void; onDeleted: () => void }) {
  const asset = useAppStore((s) => s.patrimoine.assets[0]);
  return asset ? <AssetEditPanel asset={asset} today="2026-12-15" onNotify={onNotify} onDeleted={onDeleted} /> : null;
}

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-12-15"), patrimoine: { assets: [ASSET_FIXTURE] } });
});

const addValue = (date: string, amount: string) => {
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: date } });
  fireEvent.change(screen.getByLabelText("Montant (€)"), { target: { value: amount } });
  fireEvent.click(screen.getByRole("button", { name: "Ajouter" }));
};

describe("AssetEditPanel", () => {
  it("adds a value and notifies", () => {
    const onNotify = vi.fn();
    render(<Harness onNotify={onNotify} onDeleted={vi.fn()} />);
    addValue("2026-12-12", "7 000");
    expect(current().valueHistory).toHaveLength(3);
    expect(onNotify).toHaveBeenCalledWith("Valeur enregistrée");
  });

  it("notifies when the details are saved", () => {
    const onNotify = vi.fn();
    render(<Harness onNotify={onNotify} onDeleted={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Scooter" } });
    fireEvent.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(current().label).toBe("Scooter");
    expect(onNotify).toHaveBeenCalledWith("Bien mis à jour");
  });

  it("replaces the value of the same date", () => {
    render(<Harness onNotify={vi.fn()} onDeleted={vi.fn()} />);
    addValue("2026-12-10", "6 900");
    expect(current().valueHistory).toHaveLength(2);
    expect(current().valueHistory.find((v) => v.date === "2026-12-10")?.amount).toBe(6900);
  });

  it("removes a value but never the last one", () => {
    render(<Harness onNotify={vi.fn()} onDeleted={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Supprimer la valeur du 1 déc. 2026" }));
    expect(current().valueHistory).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Supprimer la valeur du 10 déc. 2026" })).toBeDisabled();
  });

  it("deletes the asset", () => {
    const onNotify = vi.fn();
    const onDeleted = vi.fn();
    render(<Harness onNotify={onNotify} onDeleted={onDeleted} />);
    fireEvent.click(screen.getByRole("button", { name: "Supprimer le bien" }));
    expect(useAppStore.getState().patrimoine.assets).toHaveLength(0);
    expect(onNotify).toHaveBeenCalledWith("Bien supprimé");
    expect(onDeleted).toHaveBeenCalled();
  });
});

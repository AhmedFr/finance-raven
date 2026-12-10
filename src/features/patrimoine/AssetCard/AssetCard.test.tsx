import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetCard } from "./AssetCard";

describe("AssetCard", () => {
  it("shows the kind, the latest value and its date, and opens", () => {
    const onOpen = vi.fn();
    render(<AssetCard asset={ASSET_FIXTURE} onOpen={onOpen} />);
    const card = screen.getByTestId("asset-card");
    expect(card).toHaveAttribute("aria-label", "Voiture test");
    expect(card).toHaveTextContent("Véhicule");
    expect(card).toHaveTextContent("10 déc. 2026");
    expect(screen.getByTestId("asset-value").textContent).toMatch(/7\s500,00\s€/);
    expect(card).toHaveAccessibleDescription(/Véhicule.*7\s500,00\s€.*10 déc\. 2026/);
    fireEvent.click(card);
    expect(onOpen).toHaveBeenCalledWith("a1");
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { ValueHistory } from "./ValueHistory";

describe("ValueHistory", () => {
  it("lists values newest first and removes one", () => {
    const onRemove = vi.fn();
    render(<ValueHistory values={ASSET_FIXTURE.valueHistory} onRemove={onRemove} />);
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("10 déc. 2026");
    fireEvent.click(screen.getByRole("button", { name: "Supprimer la valeur du 1 déc. 2026" }));
    expect(onRemove).toHaveBeenCalledWith("v1");
  });

  it("disables removal of the last value", () => {
    render(<ValueHistory values={ASSET_FIXTURE.valueHistory.slice(0, 1)} onRemove={vi.fn()} />);
    expect(screen.getByRole("button", { name: /Supprimer la valeur du/ })).toBeDisabled();
  });
});

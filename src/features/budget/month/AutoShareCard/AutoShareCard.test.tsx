import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeAutoShare } from "../budgetMonth.fixtures";
import { AutoShareCard } from "./AutoShareCard";

describe("AutoShareCard", () => {
  it("shows the percentage, the target and the counts", () => {
    render(<AutoShareCard share={makeAutoShare()} />);
    const box = screen.getByTestId("auto-share");
    expect(box).toHaveTextContent("50 % classées automatiquement");
    expect(box).toHaveTextContent("Objectif 90 %");
    expect(box).toHaveTextContent("2 auto");
    expect(box).toHaveTextContent("1 à la main");
    expect(box).toHaveTextContent("1 à classer");
  });

  it("explains an empty month", () => {
    render(<AutoShareCard share={makeAutoShare({ share: null, total: 0, auto: 0, manual: 0, uncategorized: 0 })} />);
    expect(screen.getByTestId("auto-share")).toHaveTextContent("Pas encore de transaction ce mois-ci");
  });
});

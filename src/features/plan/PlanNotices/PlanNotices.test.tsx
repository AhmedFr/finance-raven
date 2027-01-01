import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { PlanNotices } from "./PlanNotices";
import type { PlanNoticesProps } from "./PlanNotices.types";

const renderNotices = (over: Partial<PlanNoticesProps> = {}) =>
  render(
    <MemoryRouter>
      <PlanNotices year={2027} caissesSetUp hasSplit rulePercent={20} suggestedPercent={35} {...over} />
    </MemoryRouter>,
  );

describe("PlanNotices", () => {
  it("warns when the rule keeps less than needed and links to the rule", () => {
    renderNotices();
    expect(screen.getByTestId("plan-reserve-warning")).toHaveTextContent("Pour 2027, il faudrait garder 35 % : ta règle garde 20 %.");
    expect(screen.getByRole("link", { name: "Ajuster ma règle" })).toHaveAttribute("href", "/caisses/regle?annee=2027");
  });

  it("stays quiet when the rule keeps enough, or when there is nothing to reserve", () => {
    const { container } = renderNotices({ rulePercent: 35 });
    expect(container).toBeEmptyDOMElement();
    expect(renderNotices({ suggestedPercent: null }).container).toBeEmptyDOMElement();
  });

  it("warns when the rule has no reserve percentage at all", () => {
    renderNotices({ rulePercent: null });
    expect(screen.getByTestId("plan-reserve-warning")).toHaveTextContent("il faudrait garder 35 % : ta règle ne garde aucun pourcentage pour les impôts.");
  });

  it("asks to create the caisses or to fill the rule first", () => {
    renderNotices({ caissesSetUp: false, hasSplit: false });
    expect(screen.getByRole("link", { name: "Créer mes caisses" })).toHaveAttribute("href", "/caisses");
    renderNotices({ hasSplit: false });
    expect(screen.getByRole("link", { name: "Remplir ma règle" })).toHaveAttribute("href", "/caisses/regle");
    expect(screen.queryByTestId("plan-reserve-warning")).not.toBeInTheDocument();
  });
});

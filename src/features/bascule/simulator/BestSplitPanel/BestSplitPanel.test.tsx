import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SAMPLE_BEST, SAMPLE_CURRENT } from "./BestSplitPanel.fixtures";
import { BestSplitPanel } from "./BestSplitPanel";

describe("BestSplitPanel", () => {
  it("gives the gain over the current shares, applies the found shares and warns when they hold no salary", async () => {
    const onUse = vi.fn();
    render(<BestSplitPanel best={SAMPLE_BEST} current={SAMPLE_CURRENT} onUse={onUse} />);
    expect(screen.getByText(/Meilleure répartition : 0 % en rémunération, 100 % en dividendes/)).toHaveTextContent(/2\s?000\s€ de plus qu'avec tes parts/);
    expect(screen.getByText("Aucun trimestre.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Utiliser ces parts" }));
    expect(onUse).toHaveBeenCalledWith({ salaryShare: 0, dividendShare: 1 });
  });

  it("says the shares are already the best and offers nothing to apply when there is no gain", () => {
    render(<BestSplitPanel best={SAMPLE_BEST} current={SAMPLE_BEST.result} onUse={vi.fn()} />);
    expect(screen.getByText(/tes parts sont déjà les meilleures/)).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

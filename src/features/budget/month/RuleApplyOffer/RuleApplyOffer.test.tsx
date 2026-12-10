import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { RuleApplyOffer } from "./RuleApplyOffer";

describe("RuleApplyOffer", () => {
  it("offers to apply the rule to the matching past transactions", async () => {
    const onApply = vi.fn();
    render(<RuleApplyOffer count={4} onApply={onApply} />);
    expect(screen.getByTestId("rule-apply-offer")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Appliquer à 4 transactions" }));
    expect(onApply).toHaveBeenCalledOnce();
  });

  it("renders nothing without matches", () => {
    render(<RuleApplyOffer count={0} onApply={() => {}} />);
    expect(screen.queryByTestId("rule-apply-offer")).not.toBeInTheDocument();
  });
});

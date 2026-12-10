import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { makeTransaction } from "../../../../domain/statements/statements.fixtures";
import { CATEGORIES } from "../budgetMonth.fixtures";
import { UncategorizedQueue } from "./UncategorizedQueue";
import type { UncategorizedQueueProps } from "./UncategorizedQueue.types";

const item = { transaction: makeTransaction({ id: "t1", rawLabel: "BOULANGERIE PAUL", counterparty: "Boulangerie Paul", amount: -4.8, date: "2026-12-03" }), eur: -4.8 };

function setup(patch: Partial<UncategorizedQueueProps> = {}) {
  const props: UncategorizedQueueProps = {
    count: 2, item, accountLabel: "Revolut", chips: CATEGORIES, showInflows: false, hasInflows: true, ruleOn: false, match: "BOULANGERIE PAUL", busy: false,
    onPick: vi.fn(), onShowInflowsChange: vi.fn(), onSkip: vi.fn(), onRuleToggle: vi.fn(), onMatchChange: vi.fn(), ...patch,
  };
  render(<UncategorizedQueue {...props} />);
  return props;
}

describe("UncategorizedQueue", () => {
  it("shows the inflows toggle and reports changes", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("checkbox", { name: "Afficher aussi les entrées" }));
    expect(p.onShowInflowsChange).toHaveBeenCalledWith(true);
  });

  it("keeps the toggle and the done status when the filtered queue is empty", () => {
    setup({ count: 0, item: null });
    expect(screen.getByRole("status")).toHaveTextContent("Tout est classé");
    expect(screen.getByRole("checkbox", { name: "Afficher aussi les entrées" })).toBeInTheDocument();
  });

  it("hides the toggle when there are no inflows", () => {
    setup({ hasInflows: false });
    expect(screen.queryByRole("checkbox", { name: "Afficher aussi les entrées" })).not.toBeInTheDocument();
  });

  it("shows the count and the current item", () => {
    setup();
    expect(screen.getByRole("region", { name: "À classer" })).toBeInTheDocument();
    expect(screen.getByTestId("uncategorized-count")).toHaveTextContent("2 transactions à classer");
    const current = screen.getByTestId("uncategorized-item");
    expect(current).toHaveTextContent("Boulangerie Paul");
    expect(current).toHaveTextContent("3 déc. 2026");
    expect(current).toHaveTextContent("Revolut");
    expect(current).toHaveTextContent("4,80");
  });

  it("picks a category with a chip and skips", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("button", { name: "Restaurants" }));
    expect(p.onPick).toHaveBeenCalledWith("restaurants");
    await userEvent.click(screen.getByRole("button", { name: "Passer" }));
    expect(p.onSkip).toHaveBeenCalledOnce();
  });

  it("picks the chip matching keys 1 to 9 while focus is inside the queue", async () => {
    const p = setup();
    screen.getByRole("button", { name: "Passer" }).focus();
    await userEvent.keyboard("2");
    expect(p.onPick).toHaveBeenCalledWith("restaurants");
    await userEvent.keyboard("9");
    expect(p.onPick).toHaveBeenCalledTimes(1);
  });

  it("does not hijack digits typed in the rule field", async () => {
    const p = setup({ ruleOn: true });
    await userEvent.type(screen.getByRole("textbox", { name: "Le libellé contient" }), "1");
    expect(p.onPick).not.toHaveBeenCalled();
    expect(p.onMatchChange).toHaveBeenCalled();
  });

  it("reveals the rule field only when the checkbox is on", async () => {
    const p = setup();
    expect(screen.queryByRole("textbox", { name: "Le libellé contient" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox", { name: "Toujours classer ainsi" }));
    expect(p.onRuleToggle).toHaveBeenCalledWith(true);
  });

  it("blocks picking while the rule text is empty", () => {
    setup({ ruleOn: true, match: "  " });
    expect(screen.getByRole("button", { name: "Courses" })).toHaveAttribute("aria-disabled", "true");
  });

  it("says when everything is classified", () => {
    setup({ count: 0, item: null });
    expect(screen.getByText("Tout est classé pour ce mois.")).toBeInTheDocument();
    expect(screen.queryByTestId("uncategorized-queue")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Tout est classé");
  });

  it("keeps chips focusable while busy and ignores their clicks", async () => {
    const p = setup({ busy: true });
    const chip = screen.getByRole("button", { name: "Courses" });
    expect(chip).not.toBeDisabled();
    await userEvent.click(chip);
    expect(p.onPick).not.toHaveBeenCalled();
  });

  it("keeps focus in the queue after the item changes and moves it to the status when empty", () => {
    const next = { transaction: makeTransaction({ id: "t2", rawLabel: "CINEMA", amount: -10 }), eur: -10 };
    const props: UncategorizedQueueProps = {
      count: 2, item, accountLabel: "Revolut", chips: CATEGORIES, showInflows: false, hasInflows: true, ruleOn: false, match: "", busy: false,
      onPick: vi.fn(), onShowInflowsChange: vi.fn(), onSkip: vi.fn(), onRuleToggle: vi.fn(), onMatchChange: vi.fn(),
    };
    const view = render(<UncategorizedQueue {...props} />);
    screen.getByRole("button", { name: "Courses" }).focus();
    view.rerender(<UncategorizedQueue {...props} item={next} />);
    expect(screen.getByTestId("uncategorized-queue").contains(document.activeElement)).toBe(true);
    view.rerender(<UncategorizedQueue {...props} item={null} count={0} />);
    expect(screen.getByRole("status")).toHaveFocus();
  });
});

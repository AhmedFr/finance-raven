import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CATEGORIES } from "../budgetMonth.fixtures";
import { CategoryChips } from "./CategoryChips";

describe("CategoryChips", () => {
  it("renders one button per category inside a named group", async () => {
    const onPick = vi.fn();
    render(<CategoryChips categories={CATEGORIES} onPick={onPick} />);
    const group = screen.getByRole("group", { name: "Choisir une catégorie" });
    expect(group.querySelectorAll("button")).toHaveLength(3);
    await userEvent.click(screen.getByRole("button", { name: "Restaurants" }));
    expect(onPick).toHaveBeenCalledWith("restaurants");
  });

  it("disables every chip when asked", () => {
    render(<CategoryChips categories={CATEGORIES} disabled onPick={() => {}} />);
    expect(screen.getByRole("button", { name: "Courses" })).toHaveAttribute("aria-disabled", "true");
  });
});

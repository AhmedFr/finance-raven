import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CategoryRow } from "./CategoryRow";

const category = { id: "c", label: "Courses", scope: "perso" as const, monthlyTarget: 300, archived: false };

describe("CategoryRow", () => {
  it("shows the target and opens the editor", async () => {
    const onOpen = vi.fn();
    render(<ul><CategoryRow category={category} onOpen={onOpen} /></ul>);
    expect(screen.getByTestId("category-row").textContent).toMatch(/Objectif 300,00\s€/);
    await userEvent.click(screen.getByRole("button", { name: "Modifier Courses" }));
    expect(onOpen).toHaveBeenCalled();
  });

  it("says when there is no target", () => {
    render(<ul><CategoryRow category={{ ...category, monthlyTarget: null }} onOpen={() => {}} /></ul>);
    expect(screen.getByText("Sans objectif")).toBeInTheDocument();
  });
});

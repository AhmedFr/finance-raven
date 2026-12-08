import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuestionRow } from "./QuestionRow";

const question = { id: "q1", text: "Une holding ?", answer: null };
const renderRow = (over: Partial<Parameters<typeof QuestionRow>[0]> = {}) =>
  render(<ul><QuestionRow index={0} question={question} onChange={vi.fn()} onRemove={vi.fn()} {...over} /></ul>);

describe("QuestionRow", () => {
  it("shows the question and an empty answer", () => {
    renderRow();
    expect(screen.getByLabelText("Question 1")).toHaveValue("Une holding ?");
    expect(screen.getByLabelText("Réponse à la question 1")).toHaveValue("");
  });

  it("reports an edited answer", async () => {
    const onChange = vi.fn();
    renderRow({ onChange });
    await userEvent.type(screen.getByLabelText("Réponse à la question 1"), "O");
    expect(onChange).toHaveBeenCalledWith({ answer: "O" });
  });

  it("removes the question", async () => {
    const onRemove = vi.fn();
    renderRow({ onRemove });
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la question 1" }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});

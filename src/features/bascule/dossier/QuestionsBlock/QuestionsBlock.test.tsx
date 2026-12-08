import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { QuestionsBlock } from "./QuestionsBlock";

const questions = [{ id: "q1", text: "Une holding ?", answer: null }, { id: "q2", text: "Quelle mutuelle ?", answer: "Une mutuelle TNS" }];
const handlers = { onAdd: vi.fn(), onChange: vi.fn(), onRemove: vi.fn() };

describe("QuestionsBlock", () => {
  it("lists every question with its answer", () => {
    render(<QuestionsBlock questions={questions} {...handlers} />);
    expect(screen.getByLabelText("Question 2")).toHaveValue("Quelle mutuelle ?");
    expect(screen.getByLabelText("Réponse à la question 2")).toHaveValue("Une mutuelle TNS");
  });

  it("adds a question and clears the field", async () => {
    const onAdd = vi.fn();
    render(<QuestionsBlock questions={[]} {...handlers} onAdd={onAdd} />);
    const add = screen.getByRole("button", { name: "Ajouter une question" });
    expect(add).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Nouvelle question"), "Quand créer la société ?");
    await userEvent.click(add);
    expect(onAdd).toHaveBeenCalledWith("Quand créer la société ?");
    expect(screen.getByLabelText("Nouvelle question")).toHaveValue("");
  });

  it("removes a question by id", async () => {
    const onRemove = vi.fn();
    render(<QuestionsBlock questions={questions} {...handlers} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: "Supprimer la question 2" }));
    expect(onRemove).toHaveBeenCalledWith("q2");
  });
});

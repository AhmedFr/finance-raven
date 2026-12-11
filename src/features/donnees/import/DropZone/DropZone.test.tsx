import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DropZone } from "./DropZone";

const fileA = new File(["a;b"], "releve-1.csv", { type: "text/csv" });
const fileB = new File(["%PDF-1.4"], "releve-2.pdf", { type: "application/pdf" });

describe("DropZone", () => {
  it("exposes a multi-file input with the accepted extensions", () => {
    render(<DropZone onFiles={vi.fn()} />);
    const input = screen.getByTestId("statement-file-input");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("multiple");
    expect(input).toHaveAttribute("accept", ".csv,.ofx,.qfx,.txt,.pdf");
    expect(screen.getByText("Choisis un ou plusieurs fichiers ou dépose-les ici")).toBeInTheDocument();
  });

  it("sends multiple picked files", async () => {
    const onFiles = vi.fn();
    render(<DropZone onFiles={onFiles} />);
    await userEvent.upload(screen.getByTestId("statement-file-input"), [fileA, fileB]);
    expect(onFiles).toHaveBeenCalledWith([fileA, fileB]);
  });

  it("sends multiple dropped files", () => {
    const onFiles = vi.fn();
    render(<DropZone onFiles={onFiles} />);
    fireEvent.drop(screen.getByText("Choisis un ou plusieurs fichiers ou dépose-les ici").closest("label")!, {
      dataTransfer: { files: [fileA, fileB] },
    });
    expect(onFiles).toHaveBeenCalledWith([fileA, fileB]);
  });
});

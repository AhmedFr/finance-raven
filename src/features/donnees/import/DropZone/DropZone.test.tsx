import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DropZone } from "./DropZone";

const file = new File(["a;b"], "releve.csv", { type: "text/csv" });

describe("DropZone", () => {
  it("exposes the file input with the accepted extensions", () => {
    render(<DropZone onFile={vi.fn()} />);
    const input = screen.getByTestId("statement-file-input");
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("accept", ".csv,.ofx,.qfx,.txt");
    expect(screen.getByText("Choisis un fichier ou dépose-le ici")).toBeInTheDocument();
  });
  it("sends the picked file", async () => {
    const onFile = vi.fn();
    render(<DropZone onFile={onFile} />);
    await userEvent.upload(screen.getByTestId("statement-file-input"), file);
    expect(onFile).toHaveBeenCalledWith(file);
  });
  it("sends a dropped file", () => {
    const onFile = vi.fn();
    render(<DropZone onFile={onFile} />);
    fireEvent.drop(screen.getByText("Choisis un fichier ou dépose-le ici").closest("label")!, { dataTransfer: { files: [file] } });
    expect(onFile).toHaveBeenCalledWith(file);
  });
});

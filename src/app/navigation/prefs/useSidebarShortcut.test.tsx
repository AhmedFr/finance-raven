import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSidebarShortcut } from "./useSidebarShortcut";

function Probe({ onToggle }: { onToggle: () => void }) {
  useSidebarShortcut(onToggle);
  return <input aria-label="champ" />;
}

describe("useSidebarShortcut", () => {
  it("fires on Ctrl+B and Meta+B and prevents the default", () => {
    const onToggle = vi.fn();
    render(<Probe onToggle={onToggle} />);
    expect(fireEvent.keyDown(window, { key: "b", ctrlKey: true })).toBe(false);
    fireEvent.keyDown(window, { key: "B", metaKey: true });
    expect(onToggle).toHaveBeenCalledTimes(2);
  });
  it("ignores other combinations", () => {
    const onToggle = vi.fn();
    render(<Probe onToggle={onToggle} />);
    fireEvent.keyDown(window, { key: "b", ctrlKey: true, shiftKey: true });
    fireEvent.keyDown(window, { key: "b", ctrlKey: true, altKey: true });
    fireEvent.keyDown(window, { key: "b" });
    fireEvent.keyDown(window, { key: "x", ctrlKey: true });
    expect(onToggle).not.toHaveBeenCalled();
  });
  it("ignores keys typed in an input", () => {
    const onToggle = vi.fn();
    const { getByLabelText } = render(<Probe onToggle={onToggle} />);
    fireEvent.keyDown(getByLabelText("champ"), { key: "b", ctrlKey: true });
    expect(onToggle).not.toHaveBeenCalled();
  });
  it("removes its listener on unmount", () => {
    const onToggle = vi.fn();
    const { unmount } = render(<Probe onToggle={onToggle} />);
    unmount();
    fireEvent.keyDown(window, { key: "b", ctrlKey: true });
    expect(onToggle).not.toHaveBeenCalled();
  });
});

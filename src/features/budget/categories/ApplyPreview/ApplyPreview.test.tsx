import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { applyRulesToPast, useRulesPreview } from "../../../../data/budget";
import { ApplyPreview } from "./ApplyPreview";
import { appliedText, previewText } from "./previewText";

vi.mock("../../../../data/budget", () => ({ useRulesPreview: vi.fn(), applyRulesToPast: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe("ApplyPreview", () => {
  it("applies the rules and reports the count", async () => {
    vi.mocked(useRulesPreview).mockReturnValue({ patches: [{ id: "t1" }, { id: "t2" }, { id: "t3" }], byCategory: {} } as never);
    vi.mocked(applyRulesToPast).mockResolvedValue(3);
    const onApplied = vi.fn();
    render(<ApplyPreview onApplied={onApplied} />);
    expect(screen.getByTestId("apply-preview")).toHaveTextContent("3 transactions non classées seront classées");
    await userEvent.click(screen.getByRole("button", { name: "Appliquer les règles" }));
    expect(onApplied).toHaveBeenCalledWith(3);
  });

  it("disables the button when nothing matches", () => {
    vi.mocked(useRulesPreview).mockReturnValue({ patches: [], byCategory: {} });
    render(<ApplyPreview onApplied={() => {}} />);
    expect(screen.getByTestId("apply-preview")).toHaveTextContent("Aucune transaction à classer avec tes règles");
    expect(screen.getByRole("button", { name: "Appliquer les règles" })).toBeDisabled();
  });

  it("formats singular and plural", () => {
    expect(previewText(1)).toBe("1 transaction non classée sera classée");
    expect(appliedText(1)).toBe("1 transaction classée");
    expect(appliedText(4)).toBe("4 transactions classées");
  });
});

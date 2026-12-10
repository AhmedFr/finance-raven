import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { PageIntro } from "./PageIntro";
import { PAGE_INTROS } from "./PageIntro.constants";

describe("PageIntro", () => {
  beforeEach(() => {
    useAppStore.getState().showAllIntros();
  });

  it("shows the text of the page", () => {
    render(<PageIntro id="echeances" />);
    expect(screen.getByTestId("page-intro")).toHaveTextContent(PAGE_INTROS.echeances);
  });

  it("hides after a click and stores the id", async () => {
    render(<PageIntro id="echeances" />);
    await userEvent.click(screen.getByRole("button", { name: "Masquer l'explication" }));
    expect(screen.queryByTestId("page-intro")).toBeNull();
    expect(useAppStore.getState().guide.hiddenIntros).toContain("echeances");
  });

  it("renders nothing when the store already hides the id, also on remount", () => {
    useAppStore.getState().hideIntro("budget");
    const first = render(<PageIntro id="budget" />);
    expect(screen.queryByTestId("page-intro")).toBeNull();
    first.unmount();
    render(<PageIntro id="budget" />);
    expect(screen.queryByTestId("page-intro")).toBeNull();
  });

  it("keeps other pages visible", () => {
    useAppStore.getState().hideIntro("budget");
    render(<PageIntro id="dettes" />);
    expect(screen.getByTestId("page-intro")).toBeInTheDocument();
  });
});

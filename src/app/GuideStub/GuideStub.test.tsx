import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useGuideRequest } from "../navigation";
import { GuideStub } from "./GuideStub";

beforeEach(() => useGuideRequest.setState({ requestedAt: null }));

describe("GuideStub", () => {
  it("renders nothing until the guide is requested", () => {
    render(<GuideStub />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows the coming soon toast until it is closed", () => {
    render(<GuideStub />);
    act(() => useGuideRequest.getState().request());
    expect(screen.getByRole("status")).toHaveTextContent("Le guide arrive bientôt.");
    fireEvent.click(screen.getByRole("button", { name: "Fermer" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(useGuideRequest.getState().requestedAt).toBeNull();
  });
});

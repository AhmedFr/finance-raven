import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { BasculeScreen } from "./BasculeScreen";

describe("BasculeScreen", () => {
  it("shows the title, the sub-nav and the nested section", () => {
    render(
      <MemoryRouter initialEntries={["/bascule/calendrier"]}>
        <Routes>
          <Route path="bascule" element={<BasculeScreen />}>
            <Route path="calendrier" element={<p>Section calendrier</p>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Bascule" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Sections Bascule" })).toBeInTheDocument();
    expect(screen.getByText("Section calendrier")).toBeInTheDocument();
  });
});

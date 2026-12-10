import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { Check } from "../../../domain/checks/checks.types";
import { CHECK_ICONS, CHECK_LINKS } from "./ChecksCard.constants";
import { ChecksCard } from "./ChecksCard";

const IDS: Check["id"][] = ["acre", "vfl", "cap", "tva", "fx", "backup", "activity", "reserve", "statement", "payment", "control"];
const renderCard = (checks: Check[]) => render(<MemoryRouter><ChecksCard year={2026} checks={checks} /></MemoryRouter>);

describe("ChecksCard", () => {
  it("maps every check id to an icon and a link", () => {
    for (const id of IDS) {
      expect(CHECK_ICONS[id]).toBeDefined();
      expect(CHECK_LINKS[id]).toMatch(/^\//);
    }
  });

  it("renders one icon badge per check", () => {
    const checks: Check[] = IDS.slice(0, 2).map((id) => ({ id, tone: "warn", title: `t-${id}`, body: "b" }));
    const { container } = renderCard(checks);
    expect(screen.getByText("t-acre")).toBeInTheDocument();
    expect(container.querySelectorAll("li svg")).toHaveLength(2);
  });

  it("links the statement alert to the import page", () => {
    renderCard([{ id: "statement", tone: "warn", title: "Relevé de novembre 2026 manquant", body: "b" }]);
    expect(screen.getByRole("link", { name: "Ouvrir : Relevé de novembre 2026 manquant" })).toHaveAttribute("href", "/donnees/import");
  });

  it("links the payment and control alerts", () => {
    renderCard([
      { id: "payment", tone: "warn", title: "Paiement attendu non reçu : Acme", body: "b" },
      { id: "control", tone: "warn", title: "2 points de contrôle à traiter", body: "b" },
    ]);
    expect(screen.getByRole("link", { name: "Ouvrir : Paiement attendu non reçu : Acme" })).toHaveAttribute("href", "/encaissements");
    expect(screen.getByRole("link", { name: "Ouvrir : 2 points de contrôle à traiter" })).toHaveAttribute("href", "/controle");
  });

  it("shows the empty state", () => {
    renderCard([]);
    expect(screen.getByText("Rien à signaler pour 2026.")).toBeInTheDocument();
  });
});

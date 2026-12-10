import type { Meta, StoryObj } from "@storybook/react-vite";
import type { DeclarationRow } from "../../../../domain/control/control.types";
import { DeclarationCard } from "./DeclarationCard";

const period = { key: "m24310-24310", startI: 24310, endI: 24310, first: false, due: "2026-11-30", amount: 300, amountRecu: 300, ca: 2500, count: 1, plannedCount: 0 };
const row: DeclarationRow = {
  period, calculatedCa: 2500, difference: 50, status: "difference",
  declaration: { id: "d1", periodKey: period.key, declaredCa: 2550, declaredContributions: 306, filedOn: "2026-11-20", proof: { kind: "reference", text: "Accusé 42" } },
};

const meta = { title: "Controle/DeclarationCard", component: DeclarationCard } satisfies Meta<typeof DeclarationCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Difference: Story = { args: { row, creationDate: "2025-03-01", mode: "local", onEdit: () => undefined } };
export const Missing: Story = { args: { row: { ...row, declaration: null, difference: null, status: "missing" }, creationDate: "2025-03-01", mode: "local", onEdit: () => undefined } };

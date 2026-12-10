import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ControlPointItem } from "./ControlPointItem";

const meta = {
  title: "Controle/ControlPointItem",
  component: ControlPointItem,
  decorators: [(Story) => <MemoryRouter><ul style={{ listStyle: "none", padding: 0 }}><Story /></ul></MemoryRouter>],
} satisfies Meta<typeof ControlPointItem>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Warn: Story = {
  args: { point: { id: "reconciled", status: "warn", title: "Rapprochement", detail: "3 encaissements sans ligne bancaire.", fixPath: "/donnees/transactions", fixLabel: "Rapprocher" } },
};

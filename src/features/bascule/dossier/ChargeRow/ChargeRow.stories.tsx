import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { ChargeRow } from "./ChargeRow";

const meta = {
  title: "Bascule/Dossier/ChargeRow",
  component: ChargeRow,
  args: { position: 1, charge: { id: "c1", year: 2026, label: "Logiciels", amount: 600 }, onChange: fn(), onRemove: fn() },
  decorators: [(Story) => <ul style={{ margin: 0, padding: 0 }}><Story /></ul>],
} satisfies Meta<typeof ChargeRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

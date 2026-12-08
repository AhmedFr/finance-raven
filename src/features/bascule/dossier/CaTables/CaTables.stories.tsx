import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaTables } from "./CaTables";

const meta = {
  title: "Bascule/Dossier/CaTables",
  component: CaTables,
  args: {
    rows: [
      { year: 2026, sourceId: "a", sourceName: "Acme Inc.", currency: "USD", kind: "real", amount: 24000, eur: 20880 },
      { year: 2026, sourceId: "a", sourceName: "Acme Inc.", currency: "USD", kind: "planned", amount: 6000, eur: 5220 },
      { year: 2026, sourceId: "s", sourceName: "Studio Nord", currency: "EUR", kind: "real", amount: 4500, eur: 4500 },
      { year: 2027, sourceId: "a", sourceName: "Acme Inc.", currency: "USD", kind: "projected", amount: 62400, eur: 54288 },
    ],
  },
} satisfies Meta<typeof CaTables>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { rows: [] } };

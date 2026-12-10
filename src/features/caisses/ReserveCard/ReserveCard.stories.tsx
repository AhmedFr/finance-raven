import type { Meta, StoryObj } from "@storybook/react-vite";
import { ReserveCard } from "./ReserveCard";

const meta = {
  title: "Caisses/ReserveCard",
  component: ReserveCard,
  args: { label: "Réserve fiscale", status: { envelopeId: "r", balance: 1000, due: 800, shortfall: 0, level: "ok" } },
} satisfies Meta<typeof ReserveCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Covered: Story = {};
export const Low: Story = { args: { status: { envelopeId: "r", balance: 300, due: 800, shortfall: 500, level: "low" } } };

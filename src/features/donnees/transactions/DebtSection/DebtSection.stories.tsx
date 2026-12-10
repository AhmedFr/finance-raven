import type { Meta, StoryObj } from "@storybook/react-vite";
import { DebtSection } from "./DebtSection";

const meta = {
  title: "Donnees/DebtSection",
  component: DebtSection,
  args: { creditor: "Banque Exemple", onConfirm: () => {} },
} satisfies Meta<typeof DebtSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

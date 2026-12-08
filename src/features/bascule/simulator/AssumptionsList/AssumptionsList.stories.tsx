import type { Meta, StoryObj } from "@storybook/react-vite";
import { AssumptionsList } from "./AssumptionsList";

const meta = {
  title: "Bascule/AssumptionsList",
  component: AssumptionsList,
  args: {
    assumptions: [
      { id: "a", label: "Taux de cotisations TNS", verified: true, sourceUrl: "https://example.org/taux" },
      { id: "b", label: "Capital social supposé à 1 000 €", verified: false, sourceUrl: null },
    ],
  },
} satisfies Meta<typeof AssumptionsList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { assumptions: [] } };

import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetSection } from "./BudgetSection";

const meta = {
  title: "Settings/BudgetSection",
  component: BudgetSection,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

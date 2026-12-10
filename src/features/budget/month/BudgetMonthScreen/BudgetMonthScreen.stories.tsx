import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetMonthScreen } from "./BudgetMonthScreen";

const meta = {
  title: "Budget/BudgetMonthScreen",
  component: BudgetMonthScreen,
  decorators: [(Story) => <MemoryRouter initialEntries={["/?mois=2026-12"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetMonthScreen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

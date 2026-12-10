import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { CategoriesScreen } from "./CategoriesScreen";

const meta = {
  title: "Budget/CategoriesScreen",
  component: CategoriesScreen,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof CategoriesScreen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { ArchivedCategories } from "./ArchivedCategories";

const meta = {
  title: "Budget/ArchivedCategories",
  component: ArchivedCategories,
  args: { categories: [{ id: "x", label: "Vieux", scope: "perso", monthlyTarget: null, archived: true }], onOpen: () => {} },
} satisfies Meta<typeof ArchivedCategories>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

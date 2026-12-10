import type { Meta, StoryObj } from "@storybook/react-vite";
import { CategoryRow } from "./CategoryRow";

const meta = {
  title: "Budget/CategoryRow",
  component: CategoryRow,
  args: { category: { id: "c", label: "Courses", scope: "perso", monthlyTarget: 300, archived: false }, onOpen: () => {} },
} satisfies Meta<typeof CategoryRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithTarget: Story = {};
export const WithoutTarget: Story = { args: { category: { id: "c", label: "Loisirs", scope: "perso", monthlyTarget: null, archived: false } } };

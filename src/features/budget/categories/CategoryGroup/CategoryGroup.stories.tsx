import type { Meta, StoryObj } from "@storybook/react-vite";
import { CategoryGroup } from "./CategoryGroup";

const cat = (id: string, label: string, monthlyTarget: number | null) => ({ id, label, scope: "perso" as const, monthlyTarget, archived: false });

const meta = {
  title: "Budget/CategoryGroup",
  component: CategoryGroup,
  args: { title: "Perso", categories: [cat("a", "Courses", 400), cat("b", "Loisirs", null)], onOpen: () => {} },
} satisfies Meta<typeof CategoryGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { categories: [] } };

import type { Meta, StoryObj } from "@storybook/react-vite";
import { CategorySection } from "./CategorySection";

const categories = [
  { id: "courses", label: "Courses", scope: "perso" as const, monthlyTarget: null, archived: false },
  { id: "loisirs", label: "Loisirs", scope: "perso" as const, monthlyTarget: null, archived: false },
];

const meta = {
  title: "Donnees/CategorySection",
  component: CategorySection,
  args: { categories, categoryId: null, ruled: false, suggestedMatch: "SUPERMARCHE CASINO", onChange: () => {}, onCreateRule: () => {} },
} satisfies Meta<typeof CategorySection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Uncategorised: Story = {};
export const ByRule: Story = { args: { categoryId: "courses", ruled: true } };

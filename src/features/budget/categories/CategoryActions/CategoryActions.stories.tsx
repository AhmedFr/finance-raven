import type { Meta, StoryObj } from "@storybook/react-vite";
import { CategoryActions } from "./CategoryActions";

const cat = (id: string, label: string) => ({ id, label, scope: "perso" as const, monthlyTarget: null, archived: false });

const meta = {
  title: "Budget/CategoryActions",
  component: CategoryActions,
  args: {
    category: cat("a", "Courses"), others: [cat("b", "Loisirs")], error: null,
    usage: { purchases: 0, subscriptions: 0, rules: 0, transactions: 0 },
    onToggleArchive: () => {}, onMerge: () => {}, onDelete: () => {},
  },
} satisfies Meta<typeof CategoryActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Unused: Story = {};
export const Used: Story = { args: { usage: { purchases: 2, subscriptions: 0, rules: 1, transactions: 14 } } };

import type { Meta, StoryObj } from "@storybook/react-vite";
import { CategoryForm } from "./CategoryForm";

const meta = { title: "Budget/CategoryForm", component: CategoryForm, args: { initial: null, onSubmit: () => {}, onCancel: () => {} } } satisfies Meta<typeof CategoryForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Edit: Story = { args: { initial: { id: "c", label: "Courses", scope: "perso", monthlyTarget: 300, archived: false } } };

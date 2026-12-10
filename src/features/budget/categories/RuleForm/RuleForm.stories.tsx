import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleForm } from "./RuleForm";

const categories = [{ id: "courses", label: "Courses", scope: "perso" as const, monthlyTarget: null, archived: false }];

const meta = { title: "Budget/RuleForm", component: RuleForm, args: { initial: null, categories, accounts: [], onSubmit: () => {}, onCancel: () => {} } } satisfies Meta<typeof RuleForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};

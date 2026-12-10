import type { Meta, StoryObj } from "@storybook/react-vite";
import { RulesSection } from "./RulesSection";

const meta = { title: "Budget/RulesSection", component: RulesSection, args: { onNotice: () => {} } } satisfies Meta<typeof RulesSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

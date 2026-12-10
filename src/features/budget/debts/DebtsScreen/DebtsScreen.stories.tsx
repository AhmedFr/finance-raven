import type { Meta, StoryObj } from "@storybook/react-vite";
import { DebtsScreen } from "./DebtsScreen";

const meta = { title: "Budget/DebtsScreen", component: DebtsScreen } satisfies Meta<typeof DebtsScreen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

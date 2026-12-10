import type { Meta, StoryObj } from "@storybook/react-vite";
import { CategorySheet } from "./CategorySheet";

const meta = { title: "Budget/CategorySheet", component: CategorySheet, args: { state: { mode: "new" }, onClose: () => {} } } satisfies Meta<typeof CategorySheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeAutoShare } from "../budgetMonth.fixtures";
import { AutoShareCard } from "./AutoShareCard";

const meta = { title: "Budget/AutoShareCard", component: AutoShareCard, args: { share: makeAutoShare() } } satisfies Meta<typeof AutoShareCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { share: makeAutoShare({ share: null, total: 0, auto: 0, manual: 0, uncategorized: 0 }) } };

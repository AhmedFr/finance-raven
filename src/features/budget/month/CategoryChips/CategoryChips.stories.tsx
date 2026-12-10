import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { CATEGORIES } from "../budgetMonth.fixtures";
import { CategoryChips } from "./CategoryChips";

const meta = { title: "Budget/CategoryChips", component: CategoryChips, args: { categories: CATEGORIES, onPick: fn() } } satisfies Meta<typeof CategoryChips>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

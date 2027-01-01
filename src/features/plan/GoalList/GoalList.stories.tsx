import type { Meta, StoryObj } from "@storybook/react-vite";
import { goal } from "../testing/planFixtures";
import { GoalList } from "./GoalList";

const meta = { title: "Plan/GoalList", component: GoalList, args: { year: 2027, goals: [goal()] } } satisfies Meta<typeof GoalList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";

import { PlanEmpty } from "./PlanEmpty";

const meta = { title: "Plan/PlanEmpty", component: PlanEmpty, args: { year: 2027 }, decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>] } satisfies Meta<typeof PlanEmpty>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

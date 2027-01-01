import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";

import { PlanNotices } from "./PlanNotices";

const meta = { title: "Plan/PlanNotices", component: PlanNotices, args: { year: 2027, caissesSetUp: true, hasSplit: true, rulePercent: 20, suggestedPercent: 35 }, decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>] } satisfies Meta<typeof PlanNotices>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { PlanScreen } from "./PlanScreen";

const meta = { title: "Plan/PlanScreen", component: PlanScreen, decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>] } satisfies Meta<typeof PlanScreen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

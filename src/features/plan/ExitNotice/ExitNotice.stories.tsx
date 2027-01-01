import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ExitNotice } from "./ExitNotice";

const meta = { title: "Plan/ExitNotice", component: ExitNotice, args: { exitYear: 2029 }, decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>] } satisfies Meta<typeof ExitNotice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { MicroExitNotice } from "./MicroExitNotice";

const meta = { title: "Components/MicroExitNotice", component: MicroExitNotice, args: { exitYear: 2029, currentYear: 2027 }, decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>] } satisfies Meta<typeof MicroExitNotice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AlreadyOut: Story = { args: { currentYear: 2029 } };

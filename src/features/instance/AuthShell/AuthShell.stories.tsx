import type { Meta, StoryObj } from "@storybook/react-vite";
import { AuthShell } from "./AuthShell";

const meta = { title: "Instance/AuthShell", component: AuthShell, args: { title: "Connexion", lede: "Ton instance", children: <input aria-label="E-mail" /> } } satisfies Meta<typeof AuthShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

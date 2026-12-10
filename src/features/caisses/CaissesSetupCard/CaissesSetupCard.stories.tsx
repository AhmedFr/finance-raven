import type { Meta, StoryObj } from "@storybook/react-vite";
import { CaissesSetupCard } from "./CaissesSetupCard";

const meta = { title: "Caisses/CaissesSetupCard", component: CaissesSetupCard, args: { onSetup: () => {} } } satisfies Meta<typeof CaissesSetupCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

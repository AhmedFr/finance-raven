import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { CaissesIntro } from "../CaissesIntro";

const meta = {
  title: "Caisses/CaissesIntro",
  component: CaissesIntro,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof CaissesIntro>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

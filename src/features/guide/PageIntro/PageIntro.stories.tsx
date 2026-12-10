import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageIntro } from "./PageIntro";

const meta = { title: "Guide/PageIntro", component: PageIntro, args: { id: "echeances" } } satisfies Meta<typeof PageIntro>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

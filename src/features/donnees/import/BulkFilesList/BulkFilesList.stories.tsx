import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReadyFile } from "../flow/importFlow.types";
import { BulkFilesList } from "./BulkFilesList";

const files: ReadyFile[] = [
  {
    file: { name: "lcl-2026-10.pdf", bytes: new Uint8Array([1]), sha256: "a".repeat(64), mime: "application/pdf" },
    result: {
      ok: true,
      readerId: "lcl-pdf",
      bank: "LCL",
      rows: [{ date: "2026-10-05", amount: -10, currency: "EUR", rawLabel: "CB Boulangerie", counterparty: null, balanceAfter: null }],
      endBalances: {},
      periodStart: "2026-10-03",
      periodEnd: "2026-11-02",
      warnings: [],
    },
  },
  {
    file: { name: "lcl-2026-11.pdf", bytes: new Uint8Array([2]), sha256: "b".repeat(64), mime: "application/pdf" },
    result: {
      ok: true,
      readerId: "lcl-pdf",
      bank: "LCL",
      rows: [{ date: "2026-11-05", amount: -12, currency: "EUR", rawLabel: "CB Librairie", counterparty: null, balanceAfter: null }],
      endBalances: {},
      periodStart: "2026-11-03",
      periodEnd: "2026-12-02",
      warnings: [],
    },
  },
];

const meta = {
  title: "Donnees/BulkFilesList",
  component: BulkFilesList,
  args: { files, failedFiles: [], onRemove: () => {} },
} satisfies Meta<typeof BulkFilesList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithErrors: Story = {
  args: { failedFiles: [{ fileName: "scan.pdf", message: "Format PDF non pris en charge." }] },
};

import type { AssetValueInput } from "../../../domain/assets";

export interface ValueDraft {
  amount: string;
  date: string;
}

export type ValueResult = { ok: true; input: AssetValueInput } | { ok: false; error: string };

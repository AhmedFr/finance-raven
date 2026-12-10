import type { Envelope } from "../../../domain/caisses";
import type { ShareDraft } from "../SplitRuleScreen/SplitRuleScreen.types";

export interface RuleRemainderSectionProps {
  envelopes: Envelope[];
  shares: ShareDraft[];
  total: number;
  onChange: (index: number, patch: Partial<ShareDraft>) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
}

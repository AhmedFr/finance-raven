export interface ExpenseLinkOption {
  id: string;
  targetLabel: string;
}

export interface ExpenseLinkSectionProps {
  linkedLabel: string | null;
  linkedMissing?: boolean;
  suggestions: ExpenseLinkOption[];
  busy?: boolean;
  onUnlink: () => void;
  onLink: (suggestionId: string) => void;
  onCreatePurchase: () => void;
}

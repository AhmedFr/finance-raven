import type { AccountLine } from "../../../domain/networth";

export interface AccountsCardProps {
  lines: AccountLine[];
}

export interface AccountLineViewProps {
  line: AccountLine;
}

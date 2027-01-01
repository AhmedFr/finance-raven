import type { ReactNode } from "react";
import type { StatusResult } from "../../../../domain/statuses/statuses.types";

export interface StatusResultBlockProps {
  result: StatusResult;
  children?: ReactNode;
}

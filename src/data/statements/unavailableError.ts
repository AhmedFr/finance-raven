import { UNAVAILABLE_MESSAGE } from "./local/local.constants";

export function isUnavailableError(error: unknown): boolean {
  return error instanceof Error && error.message === UNAVAILABLE_MESSAGE;
}

export function invalidProps(invalid: boolean, errorId: string) {
  return invalid ? { "aria-invalid": true as const, "aria-describedby": errorId } : {};
}

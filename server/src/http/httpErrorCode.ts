import type { ApiErrorCode } from "../shared";

const BY_STATUS: Partial<Record<number, ApiErrorCode>> = {
  400: "invalid_request",
  401: "unauthorized",
  403: "forbidden_origin",
  404: "not_found",
  413: "payload_too_large",
};

export function httpErrorCode(status: number): ApiErrorCode {
  return BY_STATUS[status] ?? (status >= 500 ? "internal" : "invalid_request");
}

import type { ApiErrorCode } from "./contract";

export class ApiError extends Error {
  status: number;
  code: ApiErrorCode | "network";
  retryAfterSeconds?: number;
  body?: unknown;

  constructor(status: number, code: ApiErrorCode | "network", message: string, extra?: { retryAfterSeconds?: number; body?: unknown }) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = extra?.retryAfterSeconds;
    this.body = extra?.body;
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

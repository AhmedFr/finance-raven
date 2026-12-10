import type { ZodType } from "zod";
import { ApiError } from "./apiError";
import { apiErrorSchema, type ApiErrorCode } from "./contract";

export interface RequestOptions<T> {
  body?: unknown;
  rawBody?: string;
  schema?: ZodType<T>;
  keepalive?: boolean;
}

export type Requester = <T = void>(method: string, path: string, options?: RequestOptions<T>) => Promise<T>;

const NETWORK_MESSAGE = "Instance injoignable. Vérifie ta connexion.";

function fallbackCode(status: number): ApiErrorCode {
  if (status === 401) return "unauthorized";
  if (status === 404) return "not_found";
  if (status === 429) return "rate_limited";
  return status >= 500 ? "internal" : "invalid_request";
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const body = await readJson(response);
  const parsed = apiErrorSchema.safeParse(body);
  const header = Number(response.headers.get("Retry-After"));
  const retryAfterSeconds = parsed.success ? parsed.data.retryAfterSeconds : Number.isFinite(header) && header > 0 ? header : undefined;
  const code = parsed.success ? parsed.data.error : fallbackCode(response.status);
  const message = (parsed.success && parsed.data.message) || `Erreur ${response.status}`;
  return new ApiError(response.status, code, message, { retryAfterSeconds, body });
}

export function createRequester(fetchImpl: typeof fetch): Requester {
  return async <T>(method: string, path: string, options: RequestOptions<T> = {}): Promise<T> => {
    const payload = options.rawBody ?? (options.body === undefined ? undefined : JSON.stringify(options.body));
    let response: Response;
    try {
      response = await fetchImpl(path, {
        method,
        credentials: "same-origin",
        headers: { Accept: "application/json", ...(payload === undefined ? {} : { "Content-Type": "application/json" }) },
        body: payload,
        keepalive: options.keepalive,
      });
    } catch {
      throw new ApiError(0, "network", NETWORK_MESSAGE);
    }
    if (!response.ok) throw await toApiError(response);
    if (response.status === 204) return undefined as T;
    const data = await readJson(response);
    if (!options.schema) return data as T;
    const checked = options.schema.safeParse(data);
    if (!checked.success) throw new ApiError(response.status, "internal", "Réponse inattendue de l'instance.");
    return checked.data;
  };
}

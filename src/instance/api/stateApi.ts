import { isApiError } from "./apiError";
import {
  API_PATHS,
  conflictResponseSchema,
  putStateResponseSchema,
  stateDocumentSchema,
  type PutStateRequest,
  type StateDocument,
} from "./contract";
import type { Requester } from "./request";

export type PutResult =
  | { kind: "ok"; revision: number; updatedAt: string }
  | { kind: "conflict"; current: StateDocument };

export function createStateApi(request: Requester) {
  return {
    getState: (): Promise<StateDocument> => request("GET", API_PATHS.state, { schema: stateDocumentSchema }),
    putState: async (body: PutStateRequest, options: { keepalive?: boolean } = {}): Promise<PutResult> => {
      try {
        const done = await request("PUT", API_PATHS.state, { body, schema: putStateResponseSchema, keepalive: options.keepalive });
        return { kind: "ok", ...done };
      } catch (error) {
        const conflict = isApiError(error) && error.code === "conflict" ? conflictResponseSchema.safeParse(error.body) : null;
        if (conflict?.success) return { kind: "conflict", current: conflict.data.current };
        throw error;
      }
    },
    importState: (rawText: string): Promise<StateDocument> =>
      request("POST", API_PATHS.stateImport, { rawBody: rawText, schema: stateDocumentSchema }),
  };
}

import { z } from "zod";

export const DECLARATIONS_API_PATHS = {
  proofs: "/api/declarations/proofs",
  proof: (declarationId: string) => `/api/declarations/proofs/${encodeURIComponent(declarationId)}`,
} as const;

export const MAX_PROOF_FILE_BYTES = 5 * 1024 * 1024;

export const PROOF_MIME_TYPES = ["application/pdf", "image/png", "image/jpeg", "text/plain", "text/csv"] as const;

export const uploadProofRequestSchema = z.object({
  declarationId: z.string().min(1).max(64),
  fileName: z.string().min(1).max(255),
  mime: z.enum(PROOF_MIME_TYPES),
  base64: z.string().min(1),
});

export const storedProofSchema = z.object({
  declarationId: z.string(),
  fileName: z.string(),
  mime: z.enum(PROOF_MIME_TYPES),
  size: z.number().int().min(0),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  uploadedAt: z.string(),
});

export const storedProofListSchema = z.object({ proofs: z.array(storedProofSchema) });

export type UploadProofRequest = z.infer<typeof uploadProofRequestSchema>;
export type StoredProof = z.infer<typeof storedProofSchema>;

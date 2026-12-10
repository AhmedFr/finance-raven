import { z } from "zod";
import { appDataSchema } from "../../backup/backup.schema";

export const API_PATHS = {
  instance: "/api/instance",
  health: "/api/health",
  setup: "/api/setup",
  login: "/api/auth/login",
  logout: "/api/auth/logout",
  passkeyRegisterOptions: "/api/auth/passkey/register/options",
  passkeyRegisterVerify: "/api/auth/passkey/register/verify",
  passkeyLoginOptions: "/api/auth/passkey/login/options",
  passkeyLoginVerify: "/api/auth/passkey/login/verify",
  passkeys: "/api/auth/passkeys",
  state: "/api/state",
  stateImport: "/api/state/import",
} as const;

export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 256;

export const API_ERROR_CODES = [
  "invalid_request",
  "unauthorized",
  "forbidden_origin",
  "setup_done",
  "setup_token_invalid",
  "invalid_credentials",
  "rate_limited",
  "no_passkey",
  "passkey_failed",
  "challenge_expired",
  "conflict",
  "schema_mismatch",
  "invalid_backup",
  "not_found",
  "payload_too_large",
  "internal",
] as const;

export const apiErrorSchema = z.object({
  error: z.enum(API_ERROR_CODES),
  message: z.string().optional(),
  retryAfterSeconds: z.number().int().positive().optional(),
});

export const sessionUserSchema = z.object({ email: z.string() });

export const instanceInfoSchema = z.object({
  app: z.literal("finance-raven"),
  mode: z.literal("instance"),
  version: z.string(),
  setupRequired: z.boolean(),
  setupTokenRequired: z.boolean(),
  passkeyAvailable: z.boolean(),
  user: sessionUserSchema.nullable(),
});

export const healthSchema = z.object({ ok: z.boolean(), db: z.enum(["up", "down"]) });

const email = z.string().trim().toLowerCase().pipe(z.email());
const password = z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH);

export const setupRequestSchema = z.object({ email, password, setupToken: z.string().optional() });
export const loginRequestSchema = z.object({ email, password: z.string().min(1).max(PASSWORD_MAX_LENGTH) });
export const authResponseSchema = z.object({ user: sessionUserSchema });

export const webauthnOptionsResponseSchema = z.object({
  challengeId: z.string(),
  options: z.record(z.string(), z.unknown()),
});
export const passkeyRegisterVerifyRequestSchema = z.object({
  challengeId: z.string(),
  label: z.string().trim().max(80).optional(),
  response: z.record(z.string(), z.unknown()),
});
export const passkeyLoginVerifyRequestSchema = z.object({
  challengeId: z.string(),
  response: z.record(z.string(), z.unknown()),
});
export const passkeySchema = z.object({
  id: z.string(),
  label: z.string(),
  createdAt: z.string(),
  lastUsedAt: z.string().nullable(),
});
export const passkeyListSchema = z.object({ passkeys: z.array(passkeySchema) });

export const appStateSchema = appDataSchema.extend({
  onboarded: z.boolean(),
  ui: z.object({ year: z.number().int().nullable() }),
  lastExportAt: z.string().nullable(),
});

export const stateDocumentSchema = z.object({
  revision: z.number().int().min(0),
  schemaVersion: z.number().int().min(1),
  data: appStateSchema.nullable(),
  updatedAt: z.string().nullable(),
});
export const putStateRequestSchema = z.object({
  baseRevision: z.number().int().min(0),
  schemaVersion: z.number().int().min(1),
  data: appStateSchema,
});
export const conflictResponseSchema = z.object({
  error: z.literal("conflict"),
  current: stateDocumentSchema,
});
export const putStateResponseSchema = z.object({
  revision: z.number().int().min(1),
  updatedAt: z.string(),
});

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
export type ApiErrorBody = z.infer<typeof apiErrorSchema>;
export type SessionUser = z.infer<typeof sessionUserSchema>;
export type InstanceInfo = z.infer<typeof instanceInfoSchema>;
export type Health = z.infer<typeof healthSchema>;
export type SetupRequest = z.infer<typeof setupRequestSchema>;
export type LoginRequest = z.infer<typeof loginRequestSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
export type WebauthnOptionsResponse = z.infer<typeof webauthnOptionsResponseSchema>;
export type PasskeyRegisterVerifyRequest = z.infer<typeof passkeyRegisterVerifyRequestSchema>;
export type PasskeyLoginVerifyRequest = z.infer<typeof passkeyLoginVerifyRequestSchema>;
export type Passkey = z.infer<typeof passkeySchema>;
export type PasskeyList = z.infer<typeof passkeyListSchema>;
export type StateDocument = z.infer<typeof stateDocumentSchema>;
export type PutStateRequest = z.infer<typeof putStateRequestSchema>;
export type PutStateResponse = z.infer<typeof putStateResponseSchema>;
export type ConflictResponse = z.infer<typeof conflictResponseSchema>;

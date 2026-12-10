import { generateAuthenticationOptions, verifyAuthenticationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON } from "@simplewebauthn/server";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { passkeys } from "../db/schema";
import { passkeyLoginVerifyRequestSchema } from "./apiContract";
import type { WebauthnOptionsResponse } from "./apiContract";
import { jsonError, rateLimited } from "../http";
import { consumeChallenge, createChallenge } from "./challenges";
import { clientIp } from "./clientIp";
import { findOwnerById, hasPasskey } from "./owner";
import { parseJson } from "./parseJson";
import { findPasskey, listPasskeyRows } from "./passkeyQueries";
import type { RateLimiter } from "./rateLimiter";
import { startSession } from "./startSession";

export function passkeyLoginRoutes(deps: AppDeps, limiter: RateLimiter): Hono<AppEnv> {
  const app = new Hono<AppEnv>();

  app.post("/auth/passkey/login/options", async (c) => {
    if (!(await hasPasskey(deps.db))) return jsonError(c, 409, "no_passkey");
    const rows = await listPasskeyRows(deps.db);
    const options = await generateAuthenticationOptions({
      rpID: deps.config.rpId,
      userVerification: "preferred",
      allowCredentials: rows.map((row) => ({ id: row.id, transports: row.transports ?? undefined })),
    });
    const challengeId = await createChallenge(deps, "authentication", options.challenge, null);
    const body: WebauthnOptionsResponse = { challengeId, options: { ...options } };
    return c.json(body);
  });

  app.post("/auth/passkey/login/verify", async (c) => {
    const ip = clientIp(c, deps.config);
    const body = await parseJson(c, passkeyLoginVerifyRequestSchema);
    if (!body) return jsonError(c, 400, "invalid_request");
    const slot = limiter.reserve(ip);
    if (slot.retryAfterSeconds !== null) return rateLimited(c, slot.retryAfterSeconds);
    const stored = await consumeChallenge(deps, body.challengeId, "authentication");
    if (!stored) {
      slot.release();
      return jsonError(c, 400, "challenge_expired");
    }
    const credentialId = typeof body.response.id === "string" ? body.response.id : "";
    const row = credentialId ? await findPasskey(deps.db, credentialId) : null;
    const failed = () => jsonError(c, 401, "passkey_failed");
    if (!row) return failed();
    try {
      const result = await verifyAuthenticationResponse({
        response: body.response as unknown as AuthenticationResponseJSON,
        expectedChallenge: stored.challenge,
        expectedOrigin: deps.config.origin,
        expectedRPID: deps.config.rpId,
        credential: {
          id: row.id,
          publicKey: new Uint8Array(Buffer.from(row.publicKey, "base64url")),
          counter: row.counter,
          transports: row.transports ?? undefined,
        },
      });
      if (!result.verified) return failed();
      await deps.db
        .update(passkeys)
        .set({ counter: result.authenticationInfo.newCounter, lastUsedAt: deps.now() })
        .where(eq(passkeys.id, row.id));
    } catch {
      return failed();
    }
    const owner = await findOwnerById(deps.db, row.userId);
    if (!owner) return failed();
    slot.release();
    limiter.clear(ip);
    return startSession(c, deps, owner, 200);
  });

  return app;
}

import { generateRegistrationOptions, verifyRegistrationResponse } from "@simplewebauthn/server";
import type { RegistrationResponseJSON } from "@simplewebauthn/server";
import { Hono } from "hono";
import type { AppDeps, AppEnv } from "../app.types";
import { passkeys } from "../db/schema";
import { passkeyRegisterVerifyRequestSchema } from "./apiContract";
import type { Passkey, WebauthnOptionsResponse } from "./apiContract";
import { jsonError } from "../http";
import { consumeChallenge, createChallenge } from "./challenges";
import { parseJson } from "./parseJson";
import { PASSKEY_LABEL_PREFIX } from "./auth.constants";
import { requireUser } from "./requireUser";
import { listPasskeyRows } from "./passkeyQueries";

export function passkeyRegisterRoutes(deps: AppDeps): Hono<AppEnv> {
  const app = new Hono<AppEnv>();
  app.use("/auth/passkey/register/*", requireUser);

  app.post("/auth/passkey/register/options", async (c) => {
    const user = c.var.user;
    if (!user) return jsonError(c, 401, "unauthorized");
    const existing = await listPasskeyRows(deps.db);
    const options = await generateRegistrationOptions({
      rpName: deps.config.rpName,
      rpID: deps.config.rpId,
      userName: user.email,
      userID: new TextEncoder().encode(user.id),
      attestationType: "none",
      authenticatorSelection: { residentKey: "preferred", userVerification: "preferred" },
      excludeCredentials: existing.map((row) => ({ id: row.id, transports: row.transports ?? undefined })),
    });
    const challengeId = await createChallenge(deps, "registration", options.challenge, user.id);
    const body: WebauthnOptionsResponse = { challengeId, options: { ...options } };
    return c.json(body);
  });

  app.post("/auth/passkey/register/verify", async (c) => {
    const user = c.var.user;
    if (!user) return jsonError(c, 401, "unauthorized");
    const body = await parseJson(c, passkeyRegisterVerifyRequestSchema);
    if (!body) return jsonError(c, 400, "invalid_request");
    const stored = await consumeChallenge(deps, body.challengeId, "registration");
    if (!stored || stored.userId !== user.id) return jsonError(c, 400, "challenge_expired");
    try {
      const result = await verifyRegistrationResponse({
        response: body.response as unknown as RegistrationResponseJSON,
        expectedChallenge: stored.challenge,
        expectedOrigin: deps.config.origin,
        expectedRPID: deps.config.rpId,
      });
      if (!result.verified) return jsonError(c, 400, "passkey_failed");
      const { credential, credentialDeviceType, credentialBackedUp } = result.registrationInfo;
      const now = deps.now();
      const label = body.label || `${PASSKEY_LABEL_PREFIX} ${now.toISOString().slice(0, 10)}`;
      await deps.db.insert(passkeys).values({
        id: credential.id,
        userId: user.id,
        publicKey: Buffer.from(credential.publicKey).toString("base64url"),
        counter: credential.counter,
        transports: credential.transports ?? null,
        deviceType: credentialDeviceType,
        backedUp: credentialBackedUp,
        label,
        createdAt: now,
      });
      const created: Passkey = { id: credential.id, label, createdAt: now.toISOString(), lastUsedAt: null };
      return c.json(created, 201);
    } catch {
      return jsonError(c, 400, "passkey_failed");
    }
  });

  return app;
}

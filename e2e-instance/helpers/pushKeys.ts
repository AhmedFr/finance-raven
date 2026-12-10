import { createECDH, randomBytes } from "node:crypto";

export interface PushKeys {
  ecdh: ReturnType<typeof createECDH>;
  publicKey: Buffer;
  authSecret: Buffer;
  p256dh: string;
  auth: string;
}

export const toBase64Url = (bytes: Buffer): string => bytes.toString("base64url");

export function generatePushKeys(): PushKeys {
  const ecdh = createECDH("prime256v1");
  ecdh.generateKeys();
  const publicKey = ecdh.getPublicKey();
  const authSecret = randomBytes(16);
  return { ecdh, publicKey, authSecret, p256dh: toBase64Url(publicKey), auth: toBase64Url(authSecret) };
}

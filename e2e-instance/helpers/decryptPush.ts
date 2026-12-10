import { createDecipheriv, hkdfSync } from "node:crypto";
import type { PushKeys } from "./pushKeys";

const SALT_LENGTH = 16;
const RECORD_SIZE_LENGTH = 4;
const TAG_LENGTH = 16;
const LAST_RECORD_DELIMITER = 0x02;

const derive = (ikm: Buffer, salt: Buffer, info: Buffer, length: number): Buffer => Buffer.from(hkdfSync("sha256", ikm, salt, info, length));

export function decryptPush(body: Buffer, keys: PushKeys): string {
  const salt = body.subarray(0, SALT_LENGTH);
  const idLength = body[SALT_LENGTH + RECORD_SIZE_LENGTH];
  const headerLength = SALT_LENGTH + RECORD_SIZE_LENGTH + 1 + idLength;
  const senderPublicKey = body.subarray(SALT_LENGTH + RECORD_SIZE_LENGTH + 1, headerLength);
  const encrypted = body.subarray(headerLength);

  const sharedSecret = keys.ecdh.computeSecret(senderPublicKey);
  const keyInfo = Buffer.concat([Buffer.from("WebPush: info\0"), keys.publicKey, senderPublicKey]);
  const ikm = derive(sharedSecret, keys.authSecret, keyInfo, 32);
  const contentKey = derive(ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16);
  const nonce = derive(ikm, salt, Buffer.from("Content-Encoding: nonce\0"), 12);

  const decipher = createDecipheriv("aes-128-gcm", contentKey, nonce);
  decipher.setAuthTag(encrypted.subarray(encrypted.length - TAG_LENGTH));
  const padded = Buffer.concat([decipher.update(encrypted.subarray(0, encrypted.length - TAG_LENGTH)), decipher.final()]);

  let end = padded.length;
  while (end > 0 && padded[end - 1] === 0) end -= 1;
  if (end === 0 || padded[end - 1] !== LAST_RECORD_DELIMITER) throw new Error("Push payload without the last record delimiter");
  return padded.subarray(0, end - 1).toString("utf8");
}

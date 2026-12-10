import type { UploadProofRequest } from "../../../src/instance/api/declarationsContract";

type ProofMime = UploadProofRequest["mime"];

const PDF_MAGIC = Buffer.from("%PDF-");
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);

function startsWith(bytes: Buffer, magic: Buffer): boolean {
  return bytes.length >= magic.length && bytes.subarray(0, magic.length).equals(magic);
}

export function matchesMime(mime: ProofMime, bytes: Buffer): boolean {
  switch (mime) {
    case "application/pdf":
      return startsWith(bytes, PDF_MAGIC);
    case "image/png":
      return startsWith(bytes, PNG_MAGIC);
    case "image/jpeg":
      return startsWith(bytes, JPEG_MAGIC);
    default:
      return !bytes.includes(0);
  }
}

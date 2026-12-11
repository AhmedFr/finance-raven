const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];
const MAX_SCAN_OFFSET = 16;

export function isPdf(bytes: Uint8Array): boolean {
  const limit = Math.min(bytes.length - PDF_SIGNATURE.length, MAX_SCAN_OFFSET);
  for (let offset = 0; offset <= limit; offset += 1) {
    let matched = true;
    for (let i = 0; i < PDF_SIGNATURE.length; i += 1) {
      if (bytes[offset + i] !== PDF_SIGNATURE[i]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

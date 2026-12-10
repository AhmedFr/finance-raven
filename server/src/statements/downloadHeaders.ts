const MIME_PATTERN = /^[\w.+-]+\/[\w.+-]+$/;
const FALLBACK_MIME = "application/octet-stream";

export function safeMime(mime: string): string {
  return mime.length <= 100 && MIME_PATTERN.test(mime) ? mime : FALLBACK_MIME;
}

export function asciiName(name: string): string {
  return name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
}

export function encodeRfc5987(name: string): string {
  return encodeURIComponent(name).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
}

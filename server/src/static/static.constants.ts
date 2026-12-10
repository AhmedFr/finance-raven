export const ASSETS_PREFIX = "/assets/";
export const INDEX_FILE = "index.html";
export const ASSET_CACHE_CONTROL = "public, max-age=31536000, immutable";
export const REVALIDATE_CACHE_CONTROL = "no-cache";
export const REVALIDATED_FILES: ReadonlySet<string> = new Set([
  "sw.js",
  "registerSW.js",
  INDEX_FILE,
  "manifest.webmanifest",
]);

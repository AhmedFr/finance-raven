export function deviceLabel(userAgent: string): string {
  if (/iPhone|iPad/.test(userAgent)) return "iPhone ou iPad";
  if (/Android/.test(userAgent)) return "Android";
  if (/Macintosh/.test(userAgent)) return "Mac";
  if (/Windows/.test(userAgent)) return "Windows";
  if (/Linux/.test(userAgent)) return "Linux";
  return "Navigateur";
}

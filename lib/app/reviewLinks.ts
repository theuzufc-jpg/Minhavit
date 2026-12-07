/** Validate a direct Google review form URL, not a general Maps page. */
export function directReviewLink(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length > 2048) return null;
  let url: URL;
  try { url = new URL(raw.trim()); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  if (url.hostname === "search.google.com" && url.pathname === "/local/writereview") {
    const placeId = url.searchParams.get("placeid") || "";
    return /^ChIJ[A-Za-z0-9_-]{12,}$/.test(placeId) ? "https://search.google.com/local/writereview?placeid=" + encodeURIComponent(placeId) : null;
  }
  if (url.hostname === "g.page" && /^\/r\/[A-Za-z0-9_-]{5,}\/review\/?$/.test(url.pathname)) {
    return "https://g.page" + url.pathname.replace(/\/$/, "");
  }
  return null;
}

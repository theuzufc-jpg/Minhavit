import "server-only";
import { HttpError } from "@/lib/auth";

const placeIdPattern = /^ChIJ[A-Za-z0-9_-]{12,}$/;

export function mapsUrl(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 2048) throw new HttpError(400, "Cole um link válido do Google Maps.");
  let url: URL;
  try { url = new URL(raw.trim()); } catch { throw new HttpError(400, "Cole um link válido do Google Maps."); }
  const host = url.hostname.toLowerCase();
  if (url.protocol !== "https:" || url.username || url.password || url.port || !(
    host === "maps.app.goo.gl" || host === "g.page" || host === "goo.gl" && url.pathname.startsWith("/maps/") ||
    (host === "google.com" || host === "www.google.com" || host === "maps.google.com" || host === "search.google.com" || host === "google.com.br" || host === "www.google.com.br") &&
      (url.pathname.startsWith("/maps") || url.pathname === "/local/writereview")
  )) throw new HttpError(400, "Use um link da página do Google Maps.");
  return url.toString();
}

export async function resolveGooglePlace(raw: string) {
  const originalUrl = mapsUrl(raw);
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) throw new HttpError(503, "A busca automática do Google ainda não foi configurada. É preciso ativar a chave do Google Maps no projeto.");
  const url = new URL(originalUrl);
  let placeId = url.searchParams.get("placeid") || url.searchParams.get("query_place_id") ||
    url.toString().match(/(?:place_id:|!1s)(ChIJ[A-Za-z0-9_-]{12,})/)?.[1] || "";
  if (!placeIdPattern.test(placeId)) {
    const response = await fetch("https://mapstools.googleapis.com/v1:resolveMapsUrls", {
      method: "POST", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
      body: JSON.stringify({ urls: [originalUrl] }), cache: "no-store", signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new HttpError(502, "O Google não conseguiu consultar esse link. Verifique a chave e as APIs do Maps.");
    const result = await response.json();
    placeId = result.entities?.[0]?.place?.replace(/^places\//, "") || "";
  }
  if (!placeIdPattern.test(placeId)) throw new HttpError(422, "Não encontramos o estabelecimento nesse link. Confira se ele aponta para a página da loja no Maps.");
  const details = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "id,displayName,rating,userRatingCount" },
    cache: "no-store", signal: AbortSignal.timeout(12000),
  });
  if (!details.ok) throw new HttpError(502, "O Google encontrou a loja, mas não liberou a nota. Confira a Places API (New) e o faturamento da chave.");
  const data = await details.json();
  if (data.id !== placeId) throw new HttpError(502, "O Google retornou dados de outro estabelecimento.");
  const rating = Number(data.rating), count = Number(data.userRatingCount);
  return {
    mapsUrl: originalUrl, placeId,
    reviewUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`,
    name: String(data.displayName?.text || "").slice(0, 160),
    rating: rating >= 1 && rating <= 5 ? rating : null,
    count: Number.isInteger(count) && count >= 0 && data.userRatingCount !== undefined ? count : null,
    updatedAt: new Date().toISOString(),
  };
}

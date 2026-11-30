import "server-only";

/** Distância em km pelas ruas (Mapbox). Devolve null se não der, e aí vale a linha reta. */
export async function kmRota(a: { lat: number; lng: number }, b: { lat: number; lng: number }): Promise<number | null> {
  const tk = process.env.MAPBOX_TOKEN; if (!tk) return null;
  try {
    const u = `https://api.mapbox.com/directions/v5/mapbox/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false&alternatives=false&access_token=${tk}`;
    const r = await fetch(u, { signal: AbortSignal.timeout(4000), next: { revalidate: 3600 } } as RequestInit);
    if (!r.ok) return null;
    const j = await r.json();
    const m = j?.routes?.[0]?.distance;
    return typeof m === "number" ? Math.round((m / 1000) * 10) / 10 : null;
  } catch { return null; }
}

type PlaceLike = { name: string; lat: number; lon: number; country?: string; state?: string };

/** Build the URL for a city page, keeping country/state so the page can label it. */
export function cityPath({ name, lat, lon, country, state }: PlaceLike) {
  const params = new URLSearchParams({ lat: String(lat), lon: String(lon) });
  if (country) params.set("country", country);
  if (state) params.set("state", state);
  return `/city/${encodeURIComponent(name)}?${params.toString()}`;
}

/** Window event that opens the global city search palette. */
export const OPEN_SEARCH_EVENT = "weather:open-search";

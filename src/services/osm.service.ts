import { http } from "../config.js";

function metersToDegreesLat(m: number) {
  return m / 111_320;
}
function metersToDegreesLon(m: number, lat: number) {
  return m / (111_320 * Math.cos((lat * Math.PI) / 180));
}

export async function nominatimSearch(
  query: string,
  lat?: number,
  lon?: number,
  radiusM = 3000,
) {
  const params: Record<string, any> = {
    q: query,
    format: "jsonv2",
    addressdetails: 1,
    limit: 10,
    // language: "id", // optional
  };

  if (typeof lat === "number" && typeof lon === "number") {
    const dy = metersToDegreesLat(radiusM);
    const dx = metersToDegreesLon(radiusM, lat);
    params.viewbox = `${lon - dx},${lat + dy},${lon + dx},${lat - dy}`;
    params.bounded = 1;
  }

  const { data } = await http.get(
    "https://nominatim.openstreetmap.org/search",
    {
      params,
      headers: { "User-Agent": "maps-llm-backend/1.0 (dev)" },
    },
  );
  return data; // array
}

export async function nominatimGeocode(address: string) {
  const { data } = await http.get(
    "https://nominatim.openstreetmap.org/search",
    {
      params: { q: address, format: "jsonv2", limit: 1 },
      headers: { "User-Agent": "maps-llm-backend/1.0 (dev)" },
    },
  );
  return Array.isArray(data) && data[0] ? data[0] : null;
}

export async function osrmRoute(
  oLat: number,
  oLon: number,
  dLat: number,
  dLon: number,
  mode: "driving" | "walking" | "bicycling" = "driving",
) {
  const profile =
    mode === "walking" ? "foot" : mode === "bicycling" ? "bike" : "car";

  const primaryUrl = `https://routing.openstreetmap.de/routed-${profile}/route/v1/${profile}/${oLon},${oLat};${dLon},${dLat}`;
  const params = { overview: "full", geometries: "polyline" };

  try {
    const { data } = await http.get(primaryUrl, { params });
    return data;
  } catch (e) {
    // fallback: OSRM public demo
    const fallbackProfile =
      mode === "walking" ? "foot" : mode === "bicycling" ? "bike" : "driving";
    const fallbackUrl = `https://router.project-osrm.org/route/v1/${fallbackProfile}/${oLon},${oLat};${dLon},${dLat}`;
    const { data } = await http.get(fallbackUrl, { params });
    return data;
  }
}

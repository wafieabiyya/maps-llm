import { env, http } from "../config.js";

const base = env.GOOGLE_BASE;
const key = env.GOOGLE_KEY;

export async function textSearchPlaces(
  query: string,
  lat?: number,
  lng?: number,
  radius?: number,
  openNow?: boolean,
) {
  const params: Record<string, any> = { query, key };

  if (lat && lng && radius) {
    params.location = `${lat},${lng}`;
    params.radius = radius;
    if (openNow !== undefined) params.opennow = openNow ? "true" : "false";
  }

  const url = `${base}/place/textsearch/json`;
  const { data } = await http.get(url, { params });
  return data;
}

export async function geocodeAddress(address: string) {
  const url = `${base}/geocode/json`;
  const { data } = await http.get(url, { params: { address, key } });
  return data;
}

export async function directions(
  origin: string,
  destination: string,
  mode: string,
) {
  const url = `${base}/directions/json`;
  const { data } = await http.get(url, {
    params: { origin, destination, mode, key },
  });
  return data;
}

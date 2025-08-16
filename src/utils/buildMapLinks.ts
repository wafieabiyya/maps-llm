export const buildPlaceMapsUrl = (placeId: string) =>
  `https://www.google.com/maps/place/?q=place_id:${placeId}`;

export const buildPlaceEmbedUrl = (placeId: string, apiKey: string) =>
  `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=place_id:${placeId}`;

export const buildDirectionsUrl = (
  origin: string,
  destination: string,
  mode = "driving",
) =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    origin,
  )}&destination=${encodeURIComponent(destination)}&travelmode=${mode}`;

export const buildDirectionsEmbedUrl = (
  origin: string,
  destination: string,
  apiKey: string,
  mode = "driving",
) =>
  `https://www.google.com/maps/embed/v1/directions?key=${apiKey}&origin=${encodeURIComponent(
    origin,
  )}&destination=${encodeURIComponent(destination)}&mode=${mode}`;

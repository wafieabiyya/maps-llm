export const buildOsmPlaceEmbedUrl = (lat: number, lon: number, zoom = 16) => {
  const delta = 0.005;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - delta},${
    lat - delta
  },${lon + delta},${lat + delta}&layer=mapnik&marker=${lat},${lon}`;
};

export const buildOsmPlaceUrl = (lat: number, lon: number, name?: string) => {
  if (name) {
    return `https://www.openstreetmap.org/#map=16/${lat}/${lon}&mlat=${lat}&mlon=${lon}`;
  }
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=16`;
};

export const buildOsmDirectionsUrl = (
  oLat: number,
  oLon: number,
  dLat: number,
  dLon: number,
  mode: "driving" | "walking" | "bicycling" = "driving",
) => {
  const engine =
    mode === "walking"
      ? "fossgis_osrm_foot"
      : mode === "bicycling"
      ? "fossgis_osrm_bike"
      : "fossgis_osrm_car";

  return `https://www.openstreetmap.org/directions?engine=${engine}&route=${oLat},${oLon};${dLat},${dLon}`;
};

export const buildOsmDirectionsEmbedUrl = (
  oLat: number,
  oLon: number,
  dLat: number,
  dLon: number,
  zoom = 14,
) => {
  const cLat = (oLat + dLat) / 2;
  const cLon = (oLon + dLon) / 2;
  const delta = 0.02;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${
    cLon - delta
  },${cLat - delta},${cLon + delta},${
    cLat + delta
  }&layer=mapnik&marker=${dLat},${dLon}&zoom=${zoom}`;
};

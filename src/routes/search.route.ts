import { Router } from "express";
import { searchSchema } from "../utils/validators";
import { parseIntentWithLLM } from "../services/llm.service.js";
import { geocodeAddress } from "../services/google.service.js";
import { textSearchPlaces } from "../services/google.service.js";
import {
  buildPlaceEmbedUrl,
  buildPlaceMapsUrl,
} from "../utils/buildMapLinks.js";
import { env } from "../config.js";

import { nominatimSearch, nominatimGeocode } from "../services/osm.service.js";
import {
  buildOsmPlaceEmbedUrl,
  buildOsmPlaceUrl,
} from "../utils/buildOsmLinks.js";

const router = Router();

router.post("/search", async (req, res, next) => {
  try {
    const { prompt, lat, lng, radius } = searchSchema.parse(req.body);
    const intent = await parseIntentWithLLM(prompt);

    // Resolve near → lat/lng (Google or OSM)
    let _lat = lat,
      _lng = lng;
    if (intent.near && (typeof _lat !== "number" || typeof _lng !== "number")) {
      if (env.MAP_PROVIDER === "google" && env.GOOGLE_KEY) {
        const geo = await geocodeAddress(intent.near);
        const loc = geo?.results?.[0]?.geometry?.location;
        if (loc) {
          _lat = loc.lat;
          _lng = loc.lng;
        }
      } else {
        const g = await nominatimGeocode(intent.near);
        if (g) {
          _lat = parseFloat(g.lat);
          _lng = parseFloat(g.lon);
        }
      }
    }

    const query = intent.category || prompt;

    if (env.MAP_PROVIDER === "google" && env.GOOGLE_KEY) {
      const places = await textSearchPlaces(
        query,
        _lat,
        _lng,
        radius ?? 3000,
        intent.constraints?.openNow,
      );
      const items = (places?.results ?? []).slice(0, 10).map((p: any) => ({
        name: p.name,
        address: p.formatted_address,
        rating: p.rating,
        user_ratings_total: p.user_ratings_total,
        place_id: p.place_id,
        location: p.geometry?.location,
        mapsUrl: buildPlaceMapsUrl(p.place_id),
        embedUrl: buildPlaceEmbedUrl(p.place_id, env.GOOGLE_KEY),
      }));
      return res.json({ intent, items, status: places?.status ?? "OK" });
    } else {
      // OSM path
      const data = await nominatimSearch(query, _lat, _lng);
      const items = (data ?? [])
        .map((d: any) => ({
          name: d.display_name?.split(",")[0] ?? "Place",
          address: d.display_name,
          rating: null,
          user_ratings_total: null,
          place_id: d.place_id,
          location: { lat: parseFloat(d.lat), lng: parseFloat(d.lon) },
        }))
        .slice(0, 10)
        .map((p: any) => ({
          ...p,
          mapsUrl: buildOsmPlaceUrl(p.location.lat, p.location.lng, p.name),
          embedUrl: buildOsmPlaceEmbedUrl(p.location.lat, p.location.lng),
        }));
      return res.json({ intent, items, status: "OK" });
    }
  } catch (e) {
    next(e);
  }
});

export default router;

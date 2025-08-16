import { Router } from "express";
import { directionsSchema } from "../utils/validators.js";
import { env } from "../config.js";

// Google path
import { directions as gDirections } from "../services/google.service.js";
import {
  buildDirectionsUrl,
  buildDirectionsEmbedUrl,
} from "../utils/buildMapLinks.js";

// OSM path
import { osrmRoute } from "../services/osm.service.js";
import {
  buildOsmDirectionsUrl,
  buildOsmDirectionsEmbedUrl,
} from "../utils/buildOsmLinks.js";

type LatLng = { lat: number; lng: number };
type Mode = "driving" | "walking" | "bicycling" | "transit";

function safeParseJSON<T = unknown>(v: unknown): T | undefined {
  if (v == null) return undefined;
  try {
    return JSON.parse(String(v)) as T;
  } catch {
    return undefined;
  }
}

function toText(p: any) {
  return "placeId" in p ? `place_id:${p.placeId}` : `${p.lat},${p.lng}`;
}

function toLatLng(p: any): LatLng {
  if ("placeId" in p)
    throw new Error(
      "placeId not supported for MAP_PROVIDER=osm. Provide lat/lng.",
    );
  return { lat: Number(p.lat), lng: Number(p.lng) };
}

const router = Router();

router.get("/directions", async (req, res, next) => {
  try {
    const parsed = directionsSchema.parse({
      origin: safeParseJSON(req.query.origin),
      destination: safeParseJSON(req.query.destination),
      mode: (req.query.mode ?? "driving") as Mode,
    });

    if (!parsed.origin || !parsed.destination) {
      return res
        .status(400)
        .json({ error: "origin & destination are required (JSON encoded)" });
    }

    if (env.MAP_PROVIDER === "google") {
      if (!env.GOOGLE_KEY) {
        return res.status(400).json({
          error: "GOOGLE_MAPS_API_KEY is required for Google provider",
        });
      }

      const originText = toText(parsed.origin);
      const destText = toText(parsed.destination);

      const data = await gDirections(originText, destText, parsed.mode);
      const route = data?.routes?.[0];
      const legs = route?.legs ?? [];

      const summary = {
        distance_m: legs.reduce(
          (a: number, l: any) => a + (l.distance?.value ?? 0),
          0,
        ),
        duration_s: legs.reduce(
          (a: number, l: any) => a + (l.duration?.value ?? 0),
          0,
        ),
        polyline: route?.overview_polyline?.points ?? null,
      };

      return res.json({
        provider: "google",
        summary,
        mapsUrl: buildDirectionsUrl(originText, destText, parsed.mode),
        embedUrl: buildDirectionsEmbedUrl(
          originText,
          destText,
          env.GOOGLE_KEY,
          parsed.mode,
        ),
      });
    }

    // transit isnt supported by osm
    if (parsed.mode === "transit") {
      return res.status(400).json({
        error:
          "Transit mode is not supported on OSM/OSRM. Use driving/walking/bicycling or set MAP_PROVIDER=google.",
      });
    }

    const o = toLatLng(parsed.origin);
    const d = toLatLng(parsed.destination);

    const profile: "driving" | "walking" | "bicycling" =
      parsed.mode === "walking"
        ? "walking"
        : parsed.mode === "bicycling"
        ? "bicycling"
        : "driving";

    const osrm = await osrmRoute(o.lat, o.lng, d.lat, d.lng, profile);
    const r = osrm?.routes?.[0];

    const summary = r
      ? {
          distance_m: Math.round(r.distance ?? 0),
          duration_s: Math.round(r.duration ?? 0),
          polyline: r.geometry ?? null, // encoded polyline from OSRM
        }
      : null;

    return res.json({
      provider: "osm",
      summary,
      mapsUrl: buildOsmDirectionsUrl(o.lat, o.lng, d.lat, d.lng, profile),
      embedUrl: buildOsmDirectionsEmbedUrl(o.lat, o.lng, d.lat, d.lng),
    });
  } catch (err: any) {
    if (String(err?.message).includes("placeId not supported")) {
      return res.status(400).json({
        error:
          "MAP_PROVIDER=osm tidak mendukung placeId. Kirim origin/destination sebagai lat/lng atau set MAP_PROVIDER=google.",
      });
    }
    next(err);
  }
});

export default router;

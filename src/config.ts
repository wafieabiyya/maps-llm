import "dotenv/config";
import axios from "axios";

export const env = {
  PORT: Number(process.env.PORT || 3000),
  MAP_PROVIDER: process.env.MAP_PROVIDER || "google",
  GOOGLE_KEY: process.env.GOOGLE_MAPS_API_KEY || "",
  GOOGLE_BASE:
    process.env.GOOGLE_MAPS_BASE || "https://maps.googleapis.com/maps/api",
  OPEN_WEBUI_BASE: process.env.OPEN_WEBUI_API_BASE || "",
  OPEN_WEBUI_KEY: process.env.OPEN_WEBUI_API_KEY || "",
};

export const http = axios.create({ timeout: 30000 });

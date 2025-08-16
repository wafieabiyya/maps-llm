# Maps + LLM Demo

This project demonstrates a simple backend + frontend setup for semantic local search queries (e.g., _“find good ramen near Dago Bandung that’s open now”_) and displaying results on a map.

---

## Features

- **Backend**: Provides an `/api/search` endpoint that takes a prompt and optional filters (radius, openNow, lat/lng).
- **Frontend**: Demo page located in the `/fe` folder (`demo.html`) styled with TailwindCSS. It allows you to:
  - Input a search prompt and filters.
  - See structured JSON response.
  - Preview map results dynamically.
- **Mapping**:
  - By default, the project uses **OpenStreetMap (OSM)** fallback.
  - Google Maps support is available via API keys — simply update your environment configuration if you prefer Google Maps.

---

## Why OSM Instead of Google Maps?

Normally, Google Maps API is the default choice, but during development, i faced issues with **credit card verification** (my available card wasn’t accepted).

As a result, i configured an **OSM-based fallback provider**. This means:

- **Current demo uses OSM.**
- **Switching to Google Maps is safe and supported.** If you have a valid credit card, just replace the relevant environment variables with your Google API key.

> ⚠️ Credit card usage for Google Maps API is safe. We only used OSM to speed up testing and avoid verification delays.

---

## How to Run

### 1. Backend

Start your backend service (Node.js / Express or your custom server) that exposes `/api/search`.

```bash
npm install
npm run dev
```

### 2. Frontend Demo

Open the demo page located in:

```
/fe/demo.html
```

Simply open it in your browser. It will call your backend and render results.

---

## Example Usage

1. Input prompt:

   ```
   cari ramen enak dekat Antapani Bandung yang buka sekarang
   ```

2. Backend response:

   ```json
   {
     "intent": {
       "intent": "places",
       "category": "ramen",
       "near": "Antapani, Bandung"
     },
     "items": [
       {
         "name": "Ramen Shop A",
         "address": "Jl. Antapani No.1",
         "rating": 4.5,
         "embedUrl": "...",
         "mapsUrl": "..."
       }
     ]
   }
   ```

3. Frontend renders a scrollable list of results and an interactive map preview.

---

## Folder Structure

```
.
├── src/    #  BE implementation
└── fe/
    └── demo.html   # Demo UI (Tailwind + vanilla JS)
    └── script.js
```

---

## Notes

- **Provider Switching**: Controlled via environment variables (`GOOGLE_API_KEY` or OSM config).
- **Demo Limitations**: For simplicity, error handling and CORS should be checked on your backend.

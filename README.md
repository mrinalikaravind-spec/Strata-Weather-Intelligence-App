# Strata Weather Intelligence App

A responsive Weather Intelligence web application built with **Google AI Studio App Build**, synced directly to **GitHub**, and deployed on **Cloudflare Pages**. The app retrieves real-time meteorological metrics and 7-day forecasts using the public **Open-Meteo APIs** with zero private API keys or backend secrets.

---

## Project Links

- **Live Cloudflare Pages URL:** `https://strata-weather-intelligence-app.pages.dev/`
- **GitHub Repository:** `https://github.com/mrinalikaravind-spec/Strata-Weather-Intelligence-App`

---

## Core Features

- **City Geocoding Search:** Converts city names into geographic coordinates (`latitude` and `longitude`) with loading indicators and graceful error states for invalid cities or empty inputs.
- **Current Weather Conditions:** Displays real-time temperature, apparent ("feels like") temperature, relative humidity, wind speed, and human-readable weather descriptions mapped from WMO weather codes.
- **7-Day Forecast & Temperature Visualization:** Renders daily forecast cards alongside temperature trends and precipitation probabilities across a 7-day window.
- **Smart Planning Recommendations:** Dynamically generates actionable daily guidance (umbrella/rain alerts, heat/cold clothing tips, and outdoor activity recommendations) based on live forecast thresholds.

---

## Public APIs Used

This application uses only public, unauthenticated Open-Meteo endpoints:

| API | Endpoint | Purpose |
| :--- | :--- | :--- |
| **Open-Meteo Geocoding API** | `https://geocoding-api.open-meteo.com/v1/search` | Converts city names into latitude and longitude coordinates |
| **Open-Meteo Forecast API** | `https://api.open-meteo.com/v1/forecast` | Fetches current weather conditions and 7-day forecast data |

---

## Workflow: Google AI Studio to GitHub

1. **Prototype & Validation in Google AI Studio:**
   - Generated the React + Vite frontend in **Google AI Studio App Build**.
   - Validated city searches, current weather metrics, 7-day forecasts, planning recommendations, and invalid-city error handling inside AI Studio preview.
   - Verified that no Google Cloud services, Gemini API keys, or environment secrets were included in the application.
2. **Direct GitHub Connection:**
   - Connected Google AI Studio directly to GitHub via the workspace's GitHub integration panel.
   - Created and pushed the project source (`package.json`, `index.html`, `src/`, and Vite build configuration) to `https://github.com/mrinalikaravind-spec/Strata-Weather-Intelligence-App`.

---

## Cloudflare Pages Deployment Configuration

The repository is continuously deployed to **Cloudflare Pages** with the following configuration:

| Setting | Value |
| :--- | :--- |
| **Production Branch** | `main` |
| **Framework Preset** | `Vite` |
| **Build Command** | `npm run build` |
| **Build Output Directory** | `dist` |
| **Environment Variables** | None (public client-side APIs only) |

### Deployment Steps
1. Open the **Cloudflare Dashboard** and navigate to **Compute (Workers & Pages)** → **Create** → **Pages** → **Import an existing Git repository**.
2. Connect GitHub and select `mrinalikaravind-spec/Strata-Weather-Intelligence-App`.
3. Configure the build command (`npm run build`) and output directory (`dist`).
4. Click **Save and Deploy** and verify the live `*.pages.dev` URL after the build succeeds.

---

## Validation & Troubleshooting Notes

- **Valid City Searches:** Verified accurate coordinate lookup, current weather rendering, 7-day forecast cards/charts, and tailored planning recommendations across multiple cities (e.g., Chennai and London).
- **Invalid City / Error Handling:** Tested non-existent city queries (e.g., `InvalidCity9999`) to confirm user-friendly error messaging without UI crashes.
- **Deployment Troubleshooting:** Resolved a frozen-lockfile dependency mismatch (`esbuild` version difference between `package.json` and `bun.lock`) so Cloudflare Pages builds cleanly using `npm` and serves the production bundle from `dist`.

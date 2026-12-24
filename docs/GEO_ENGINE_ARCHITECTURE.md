# VIVORA GEO Intelligence Engine Architecture

- **Renderer**: Real **MapLibre GL JS** (`maplibre-gl`) using configurable raster tile provider (`MAP_TILE_URL`, default OpenStreetMap tiles).
- **Optional Adapters**: `resolveMapProviderConfig()` detects `GOOGLE_MAPS_API_KEY` and `MAPBOX_ACCESS_TOKEN` without breaking MapLibre default mode.
- **Markets (`VN-2026-V1`)**: Ho Chi Minh City, Hanoi, Da Nang, Hai Phong, Can Tho, Hue, Nha Trang, Da Lat (`src/shared/geoData.ts`).
- **UI**: `GeoMapExplorer.tsx` embedded in `ExploreView` (`grid | list | map` toggle) with desktop split-screen, mobile bottom-sheet toggle, price/regulated markers, verified filter, radius slider, geolocation permission handling, and graceful tile-error fallback.
- **APIs**: `GET /api/geo/markets`, `GET /api/geo/heatmap`, `GET /api/geo/availability/:serviceId`.
- **Database**: PostGIS extension + `geo_point GEOGRAPHY(POINT, 4326)` + GIST spatial indexes in `004_smp05_geo_media_community.sql`.
- **Integrity**: Synthetic coordinates are deterministically offset inside market bounds and labeled as fictional demo locations.

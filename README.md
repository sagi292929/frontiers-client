# Frontiers Client

Frontiers Client is a React and TypeScript application for viewing and
managing markers and polygon zones on an interactive map. Users can create,
select, save, and delete map objects, and view marker coordinates in the Map
Data table. New markers and polygons remain local drafts until saved.

For feature details, see the [marker documentation](components/map/Marker/Marker-README.md)
and [polygon documentation](components/map/Polygon/Polygon-README.md).

## Prerequisites

- MongoDB Compass must be installed and running. Compass is a graphical client;
  the MongoDB database server must also be running separately.
- No manual database or collection creation is needed.
- The backend (`Frontiers_server` project) must be running and reachable at
  the configured API base URL.

## Running locally

Install dependencies and start the development server:

```sh
npm ci
npm run dev
```

The map also loads tiles from OpenStreetMap.

Other commands:

```sh
npm run build
npm run preview
```

`build` type-checks the project and creates a production build; `preview`
serves an existing production build locally.

## Backend and API

The client uses the browser's `fetch` API to communicate with the backend.
The base URL is defined in `src/config/api.ts` and currently points to
`http://localhost:5099`.

| API file | Endpoint | Purpose |
|---|---|---|
| `src/api/serverConnection.ts` | `GET /health` | Checks backend availability. |
| `components/map/Marker/markersApi.ts` | `GET`, `POST`, `DELETE /api/markers` | Loads, saves, and deletes markers. |
| `components/map/Polygon/zonesApi.ts` | `GET`, `POST`, `DELETE /api/zones` | Loads, saves, and deletes polygon zones. |

Marker and polygon API details are documented in their respective feature
READMEs linked above. The backend is a separate service and must provide these
endpoints.

## Server availability and recovery

At startup, `ServerGate` shows a connecting screen while the client requests
`/health`. It retries failed checks at one-second intervals for up to 15
seconds; each request can take up to three seconds, limited by the remaining
overall timeout. A successful 2xx response opens the app.

If the server does not respond successfully within that time, the client shows
the no-connection page. Start or restore the backend and select **Retry** to
begin a new connection-check cycle.

The gate checks availability at startup and on retry; it does not continuously
monitor the connection after the app opens. Later marker and polygon load
failures are logged. Save and delete failures are shown in the UI, and affected
drafts or markers and polygons remain available so the operation can be
retried when the backend is reachable.

## Libraries and theme

- **Leaflet** provides the map, layers, and map interactions; **React-Leaflet**
  integrates Leaflet with React.
- **Leaflet.draw** provides polygon drawing.
- **Material UI** provides the interface components and theming; React Router
  handles routing, and Vite builds and serves the client.

The application uses a Material UI **dark theme** configured in
`src/theme/index.ts`, with black backgrounds, a lime primary color, and
Inter/Roboto typography. There is currently no theme switcher.

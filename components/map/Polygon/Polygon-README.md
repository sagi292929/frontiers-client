# Polygon (Zone)

Zones are displayed using React Leaflet's `Polygon` component. Polygon rendering,
drawing, selection, and persistence are handled by separate components and the
`usePolygons` hook.

## Components and types

- `ZonePolygon.tsx` wraps `Polygon` and applies styles for selected, draft, and
  server zones. Selected styling takes precedence over draft styling. It forwards
  polygon clicks to the selection callback; it does not manage drawing state.
- `PolygonDrawing.tsx` starts and cancels Leaflet Draw's polygon handler and
  transfers completed polygon coordinates to `usePolygons`.
- `PolygonTools.tsx` provides the Add, Delete, Save, and drawing Cancel controls.
- `zonesApi.ts` implements the GET, POST, and DELETE requests.
- `usePolygons.ts` manages polygon state and coordinates these operations.

### ZonePolygon props

| Prop | Description |
| --- | --- |
| `id` | Unique zone identifier. |
| `positions` | Array of Leaflet `LatLngExpression` values. These may be coordinate tuples such as `[lat, lng]`, not only tuples. |
| `color` | Optional zone color; defaults to `#2563eb` for an unselected server zone. |
| `selected` | Optional selection flag, defaulting to `false`. |
| `onSelect` | Optional callback receiving `(id, additive)` when the polygon is clicked. |
| `isDraft` | Optional custom wrapper flag, defaulting to `false`; applies draft styling to a completed polygon that has not been saved. |

`MapZone` contains `id`, `positions`, and an optional `color`. `ManagedZone`
extends `MapZone` with `source: 'server' | 'draft'`.

## Zone state and drawing

- `zones` is an optional `MapView` prop containing `MapZone[]`. The hook treats
  these entries as server zones. It is not the rendered list or the sole source
  of server zones.
- `fetchedZones` is a `MapZone[]` populated by `getZones()` when the hook mounts
  and updated after successful saves and deletes. It has no `source` field and
  is not rendered directly. A load failure is logged to the console.
- `managedZones` is the `ManagedZone[]` passed by `MapView` to `MapContainer`,
  which renders each entry as a `ZonePolygon`. It combines server entries from
  the `zones` prop and `fetchedZones` with locally drawn drafts. When IDs
  overlap, the prop takes precedence. Deleted server IDs are hidden until the
  incoming data no longer contains them.

Clicking Add starts drawing; clicking the first point completes the polygon.
Cancel or Escape stops drawing. Leaflet Draw disallows self-intersection. While
drawing, `isDrawingPolygon` controls the Add button, instructions, and selection
behavior; Add is also disabled while placing a marker.

`FeatureGroup` and `EditControl` receive the Leaflet Draw creation event. On
completion, `PolygonDrawing` validates the first ring, sends its coordinates to
`handlePolygonCreated`, and removes the temporary Leaflet layer from the
`FeatureGroup`. The hook assigns a `draft-` ID and adds the polygon to
`managedZones`, which renders it. Drafts are held in client state, not retained
in the `FeatureGroup`, and are lost on refresh unless saved.

## Selection

`ZonePolygon` receives its selection state; it does not own it. When
`selectedZoneIds` is supplied to `MapView`, selection is controlled by the parent
through `onZoneSelect` and `onZoneDeselect`. Otherwise, `usePolygons` maintains
local selection. A regular polygon click selects one zone; Ctrl-click or
Command-click toggles a zone in the selection. Selection is not sent to the
server. When a selection callback is present, `DomEvent.stopPropagation`
prevents the polygon click from also triggering the map's deselection handler.
Clicking the map clears selection when not drawing or placing a marker.

## Delete

The Delete button is enabled when at least one zone exists and neither save nor
delete is in progress. `handleDeletePolygon` identifies the selected zones;
`handleDeleteZones` separates server zones from drafts. The server IDs are sent
together in one DELETE request. Drafts require no server request.

When no zone is selected, Delete opens `DeleteAllPolygonsDialog`; confirming it
deletes all managed zones, while Cancel or Escape dismisses it without deleting.

The API base URL comes from `src/config/api.ts` and is currently
`http://localhost:5099`. Example request:

```http
DELETE http://localhost:5099/api/zones
Content-Type: application/json

{"zoneIds":["zone-mock-3"]}
```

The client awaits the response before removing either server zones or drafts.
On a non-2xx response or network failure, it logs the error, shows
`Unable to delete polygons. Please try again.`, and leaves the zones in place.
On success, it removes them locally, updates selection, and calls the optional
`onServerZonesDeleted` callback with the deleted server IDs.

## Save

Save is enabled when at least one completed draft exists and no save or delete
is in progress. Deleting the last draft disables Save; there is no separate
original-state comparison. Save sends all current drafts, not existing server
zones, in a single request. Positions are serialized as `{lat, lng}` objects;
`color` is included when present.

```http
POST http://localhost:5099/api/zones
Content-Type: application/json

{"zones":[{"id":"draft-example","positions":[
  {"lat":32.37,"lng":34.94},
  {"lat":32.38,"lng":35.24},
  {"lat":32.14,"lng":35.07}
]}]}
```

The client awaits the response. On a non-2xx response or network failure, it
logs the error, shows `Unable to save polygons. Please try again.`, and keeps
the drafts on the map. On success, the submitted drafts are removed from
`managedZones` and added to `fetchedZones` with their existing client-generated
IDs; they are then rendered as server zones.

## Response bodies

POST and DELETE check HTTP status using `response.ok`, so any 2xx status counts
as success. They log the status but do not read or validate the response body:
for example, HTTP 200 with `{"success":false}` is treated as success. The
client also does not use any IDs returned by the server.

**TODO:** Decide whether to inspect a success flag and failure reason in these
response bodies, and whether server-returned IDs should replace client IDs.

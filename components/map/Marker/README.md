# MarkerTools

## Purpose

`MarkerTools` renders the **Object** section of the map controls: Add, Delete,
Save, and, during placement, Cancel.

It is primarily a presentation component. It receives state and callbacks
through props; `useMarkers` owns the marker state and performs the operations.

## Props

| Prop | Meaning |
|---|---|
| `hasMarkers` | At least one saved or draft marker exists. |
| `hasDrafts` | At least one marker is unsaved. |
| `isSaving` / `isDeleting` | A marker save or delete operation is in progress. |
| `isSelecting` | The symbol selector is open. |
| `isPlacing` | A symbol was chosen and the user is placing a marker. |
| `isDrawingPolygon` | Polygon drawing is active. |
| `saveMessage` | Status text for marker save or delete operations. |
| `onAdd`, `onDelete`, `onSave` | Called when the corresponding button is clicked. |
| `onSelectSymbol` | Receives the chosen symbol's `fileId`. |
| `onCancel` | Cancels symbol selection or marker placement. |

`MapTools` supplies these props. For example, it sets `hasMarkers` from
`objects.length > 0`.

## Buttons

| Button | Enabled when | Action |
|---|---|---|
| **Add** | Not selecting a symbol, placing a marker, or drawing a polygon | Opens the symbol selector. |
| **Delete** | At least one marker exists and no marker save/delete is in progress | Deletes the selected marker, or opens a delete-all confirmation if none is selected. |
| **Save** | At least one draft exists and no marker save/delete is in progress | Saves all current draft markers. |
| **Cancel** | Rendered only while placing a marker | Stops placement. The symbol selector has its own Cancel button. |

Add is not disabled just because a save or delete is in progress; Save and
Delete are independently controlled by their conditions above.

## Adding a marker

1. **Add** calls `onAdd`; `useMarkers` sets `isSelectingMarker` to `true`.
2. `MarkerTools` renders `MarkerIconSelector`, which displays the available symbols.
3. Choosing a symbol calls `onSelectSymbol(fileId)`. The selector closes and placement begins.
4. `MarkerPlacement` lets the user click the map, or press Enter while the map container is focused, to place the marker at the center.
5. `useMarkers` creates a **draft** marker with a generated ID and exits placement mode. The draft can then be saved.

Escape or Cancel stops placement without creating a marker. Cancel in the symbol
selector closes it before placement begins.

## Deleting and saving

**Delete:** If a marker is selected, the hook deletes that marker. If none is
selected, it opens a confirmation dialog for deleting all markers. Drafts are
discarded locally; saved markers are deleted through the API. If the server
request fails, the markers remain and an error message is shown.

**Save:** The hook sends all current drafts to the server, not only the selected
marker. On success, those drafts become saved markers; on failure, they remain
drafts so the user can retry.

## DeleteAllMarkersDialog

When no marker is selected, Delete opens `DeleteAllMarkersDialog`. Confirming
deletes all markers: saved markers are sent together in one DELETE request and
drafts are discarded locally. Cancel or Escape dismisses the dialog without
deleting anything.

The client waits for the server response before removing either saved markers
or drafts. On a non-2xx response or network failure, it logs the error, shows
`Unable to delete markers. Please try again.`, and leaves the markers in place.
On success, it removes them locally and clears any deleted selection.

## Instructions and accessibility

`useId()` creates an ID for the instructions text. The Add button references it
with `aria-describedby`, and `aria-expanded` reflects whether the symbol
selector is open.

The instruction text changes during placement and has `role="status"`. A second
status area displays `saveMessage`, including success or failure messages. The
buttons use `type="button"` so they do not accidentally submit a surrounding
form.

# ObjectMarker

`ObjectMarker` wraps React-Leaflet's `Marker` and displays one object as a
clickable icon on the Leaflet map. It receives the object's data and selection
state from its parent.

## How the icon is built

1. `getMarkerSymbol(file_id)` looks up the image URL and default label in `markerSymbols.ts`. An unknown ID throws an error.
2. `AccessibleMarkerIcon` extends Leaflet's `L.Icon` and configures a 40 x 40 px image.
3. `iconAnchor: [20, 40]` places the bottom center of the image at the geographic coordinate.
4. When selected, the icon gets the `marker-selected` CSS class.
5. `createIcon()`, which Leaflet calls internally, adds an accessible label and hover title to the generated image.

`useMemo` reuses the icon instance until the image URL, label, or selection
state changes. When the icon changes, React-Leaflet updates the Leaflet marker.

## Special behaviors

1. Leaflet suppresses a clicked marker's outline. `index.css` uses a box shadow for the selection square, with an outline fallback in forced-colors mode.
2. `L.DomEvent.stopPropagation(event)` stops the click from propagating to parent handlers.
3. Enter and Space activate marker selection from the keyboard.

# markersApi

Example request logs:

```text
[getMarkers] request: {
  "method": "GET",
  "url": "/api/markers"
}

[saveMarkers] request: {
  "method": "POST",
  "url": "/api/markers",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "markers": [
      {
        "id": "marker-id",
        "position": {
          "lat": 40.7,
          "lng": -74.0
        },
        "isStandard": true,
        "title": "Optional marker title",
        "file_id": 123
      }
    ]
  }
}

[deleteMarkers] request: {
  "method": "DELETE",
  "url": "/api/markers",
  "headers": {
    "Content-Type": "application/json"
  },
  "body": {
    "markerIds": ["marker-id"]
  }
}
```

The URLs above show the endpoint path; requests use the configured API base
URL. GET also sends an `Accept: application/json` header, which is not included
in its request log. The POST fields `isStandard`, `title`, and `file_id` are
optional.

## Response and error handling

- `getMarkers` accepts either a JSON array or an object with a `markers` array.
  It checks the array shape but does not validate the individual marker fields.
- `toSaveMarkersRequest` converts Leaflet positions to `{ lat, lng }` and
  includes optional fields only when defined. `toDeleteMarkersRequest` extracts
  the marker IDs.
- All three requests throw on non-2xx responses; network and JSON parsing
  failures also propagate to the caller. The hook logs load errors and displays
  save and delete errors.
- POST and DELETE accept any 2xx status, log it, and do not read the response
  body or use server-returned IDs. A 2xx response containing a failure flag
  would therefore still be treated as success.

# MarkerIconSelector.tsx

The selector displays `markerSymbols` as a horizontally scrollable row of
image-and-label buttons. Choosing a symbol calls `onSelect(file_id)`; the
parent then closes the selector and starts placement. Cancel calls `onCancel`.
If there are no symbols, the selector displays a message instead of the row.
The scrollable region is keyboard-focusable, and its heading labels the button
group.

# MarkerPlacement.tsx and MarkerPlacement.css

When `active`, `MarkerPlacement` calls `onPlaced` with the clicked map
coordinates. It focuses the map, adds the `placing-marker` class, and changes
the cursor to a crosshair. Enter places a marker at the map center when the map
container itself is focused; Escape calls `onCancel`.

The effect removes its keyboard listener and class and restores the previous
cursor when placement stops or the component unmounts. `MarkerPlacement.css`
disables pointer events on interactive Leaflet layers while placement is
active, allowing map clicks to reach the placement handler. This rule affects
pointer interactions, not keyboard focus or activation.

# markerSymbols.ts

## Icons and symbols

Marker icons come from [Wikimedia Commons](https://commons.wikimedia.org/) and
are stored in `components\map\Marker\Symbols`. `markerSymbols.ts` maps each
symbol filename to a stable `file_id`, which is saved to the database.

If a marker has no `file_id`, it uses `file_id = 1`, the standard location icon.
An unknown `file_id` does not use this fallback; it raises an error.

Vite's eager `import.meta.glob` discovers supported image files and their URLs.
The module checks that registered IDs are unique positive integers, every
registered file exists, and every discovered image has a registered ID; it
throws when these checks fail. When adding a symbol, register its filename with
a new ID and keep existing IDs unchanged so saved markers continue to resolve
to the same images.

Labels are derived from filenames: extensions and an initial pixel-size prefix
are removed, underscores and hyphens become spaces, and the first two words
are used. Symbols are sorted by ID. `getMarkerSymbol` looks up a symbol by ID.

# types.ts

`MapObject` describes marker data:

| Field | Meaning |
|---|---|
| `id` | Marker identifier. |
| `position` | Leaflet `LatLngExpression`, such as `[lat, lng]`. |
| `isStandard` | Optional flag indicating the standard symbol. |
| `title` | Optional marker title. |
| `file_id` | Optional symbol identifier. |

`ManagedObject` extends `MapObject` with `source: 'server' | 'draft'`.
The hook uses this field to distinguish incoming or saved markers from
unsaved local markers.

# useMarkers.ts

`useMarkers` coordinates marker data and actions for `MapView`. It receives
parent-supplied `objects`, the `isDrawingPolygon` flag, and an optional
`onObjectClick` callback.

## Data and state

| State or value | Purpose |
|---|---|
| `fetchedObjects` | Server markers loaded on mount and drafts saved during the session. |
| `draftObjects` | Newly placed markers not yet saved. |
| `hiddenObjectIds` | Deleted server IDs filtered out of incoming markers. |
| `allObjects` | Incoming parent and fetched markers combined with drafts for rendering. |
| `isSelectingMarker`, `isPlacingMarker`, `selectedMarkerFileId` | Track symbol selection and placement. |
| `selectedMarkerId` | Tracks the selected marker. The returned ID is `null` if it is absent from `allObjects`. |
| `isSavingMarkers`, `isDeletingMarkers`, `markerSaveMessage` | Drive the controls and status messages. |
| `markerDeleteDialog` | Ref used to open the delete-all confirmation dialog. |

On mount, the hook fetches markers and logs load failures. It combines parent
objects with fetched markers, preferring the parent object for duplicate IDs,
filters hidden IDs, marks incoming markers as `server`, and appends drafts.
Deleted server IDs remain hidden for the lifetime of the hook, so a later
marker with the same ID can also remain hidden.

## Actions and operation guards

Adding opens the symbol selector; choosing a symbol starts placement. Creating
a marker generates a random ID and appends a draft. Cancel clears the
selection/placement mode and chosen symbol. Marker selection records the ID and
calls `onObjectClick`, except while drawing a polygon; deselection clears it.

Save sends all current drafts. Delete removes the selected marker or opens the
delete-all dialog if none is selected. Drafts are removed locally; saved
markers require a successful server delete first. Saving a selected draft or
deleting a selected marker clears its selection. The hook returns the data, state,
dialog ref, and handlers for `MapView` to pass to the map and controls.

`savingRef` and `deletingRef` are synchronous `useRef` flags that prevent
overlapping save and delete operations, including before React has rendered the
updated state. Their `.current` values change immediately without causing a
render; the corresponding `isSavingMarkers` and `isDeletingMarkers` state
values update the UI. Both refs and state flags are cleared in `finally`.

# Button controls

- **Add** is enabled except while choosing a symbol, placing a marker, or drawing a polygon.
- **Delete** is enabled when at least one marker exists and no marker save or delete is in progress.
- **Save** is enabled when at least one draft (new, unsaved) marker exists and no marker save or delete is in progress.

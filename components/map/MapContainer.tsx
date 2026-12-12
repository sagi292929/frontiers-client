import { Box } from '@mui/material';
import type L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { MapContainer as LeafletMapContainer, TileLayer, useMapEvents } from 'react-leaflet';
import { ObjectMarker } from './Marker/ObjectMarker';
import { MarkerPlacement } from './Marker/MarkerPlacement';
import type { MapViewProps } from './MapView';
import { FitToServerZones } from './Polygon/FitToServerZones';
import { PolygonDrawing } from './Polygon/PolygonDrawing';
import { ZonePolygon } from './Polygon/ZonePolygon';
import type { ManagedZone } from './Polygon/types';

const DEFAULT_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const NO_SELECTION: string[] = [];
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function MapSelectionClear({
  isDrawingPolygon,
  isPlacingMarker,
  selectedZoneIds,
  onMarkerDeselect,
  onZoneDeselect,
}: {
  isDrawingPolygon: boolean;
  isPlacingMarker: boolean;
  selectedZoneIds: string[];
  onMarkerDeselect: () => void;
  onZoneDeselect?: () => void;
}) {
  useMapEvents({
    click: () => {
      if (!isDrawingPolygon && !isPlacingMarker && selectedZoneIds.length > 0) {
        onZoneDeselect?.();
      }
      if (!isDrawingPolygon && !isPlacingMarker) {
        onMarkerDeselect();
      }
    },
  });
  return null;
}

type MapContainerProps = Omit<MapViewProps, 'zoom' | 'zones' | 'objects'> &
  Required<Pick<MapViewProps, 'zoom' | 'objects'>> & {
    zones: ManagedZone[];
    polygonDrawRequest: number;
    polygonCancelRequest: number;
    isDrawingPolygon: boolean;
    isPlacingMarker: boolean;
    onMarkerPlaced: (position: L.LatLngExpression) => void;
    onCancelMarker: () => void;
    selectedMarkerId: string | null;
    onMarkerDeselect: () => void;
    onPolygonDrawingChange: (drawing: boolean) => void;
    onPolygonCreated: (positions: L.LatLngExpression[]) => void;
  };

export function MapContainer({
  center,
  zoom,
  zones,
  objects,
  selectedZoneIds = NO_SELECTION,
  onZoneSelect,
  onZoneDeselect,
  onObjectClick,
  polygonDrawRequest,
  polygonCancelRequest,
  isDrawingPolygon,
  isPlacingMarker,
  onMarkerPlaced,
  onCancelMarker,
  selectedMarkerId,
  onMarkerDeselect,
  onPolygonDrawingChange,
  onPolygonCreated,
}: MapContainerProps) {
  return (
    <Box sx={{ overflow: 'hidden', borderRadius: 2 }}>
      <LeafletMapContainer
        center={center}
        zoom={zoom}
        style={{ height: 'min(70vh, 720px)', minHeight: 320, width: '100%' }}
        scrollWheelZoom
      >
        <TileLayer url={DEFAULT_TILE_URL} attribution={TILE_ATTRIBUTION} />
        <MapSelectionClear
          isDrawingPolygon={isDrawingPolygon}
          isPlacingMarker={isPlacingMarker}
          selectedZoneIds={selectedZoneIds}
          onZoneDeselect={onZoneDeselect}
          onMarkerDeselect={onMarkerDeselect}
        />
        <FitToServerZones zones={zones} />
        <MarkerPlacement active={isPlacingMarker} onPlaced={onMarkerPlaced} onCancel={onCancelMarker} />
        <PolygonDrawing
          request={polygonDrawRequest}
          cancelRequest={polygonCancelRequest}
          onDrawingChange={onPolygonDrawingChange}
          onCreated={onPolygonCreated}
        />
        {zones.map((zone) => (
          <ZonePolygon
            key={zone.id}
            {...zone}
            selected={selectedZoneIds.includes(zone.id)}
            onSelect={isDrawingPolygon ? undefined : onZoneSelect}
            isDraft={zone.source === 'draft'}
          />
        ))}
        {objects.map((object) => (
          <ObjectMarker
            key={object.id}
            {...object}
            onClick={onObjectClick}
            selected={selectedMarkerId === object.id}
          />
        ))}
      </LeafletMapContainer>
    </Box>
  );
}

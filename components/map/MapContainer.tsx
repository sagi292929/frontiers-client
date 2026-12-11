import { Box } from '@mui/material';
import { latLngBounds } from 'leaflet';
import type L from 'leaflet';
import type { LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { useEffect, useRef } from 'react';
import { MapContainer as LeafletMapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { MapObjectMarker } from './Marker/MapObjectMarker';
import type { MapViewProps } from './MapView';
import { PolygonDrawing } from './Polygon/PolygonDrawing';
import { ZonePolygon } from './Polygon/ZonePolygon';
import type { ManagedZone } from './Polygon/types';

const DEFAULT_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const NO_SELECTION: string[] = [];
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

function MapSelectionClear({
  isDrawingPolygon,
  selectedZoneIds,
  onZoneDeselect,
}: {
  isDrawingPolygon: boolean;
  selectedZoneIds: string[];
  onZoneDeselect?: () => void;
}) {
  useMapEvents({
    click: () => {
      if (!isDrawingPolygon && selectedZoneIds.length > 0) {
        onZoneDeselect?.();
      }
    },
  });
  return null;
}

function FitToServerZones({ zones }: { zones: ManagedZone[] }) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    const serverZones = zones.filter((zone) => zone.source === 'server');
    if (fitted.current || serverZones.length === 0) {
      return;
    }
    fitted.current = true;
    map.fitBounds(latLngBounds(serverZones.flatMap((zone) => zone.positions as LatLngTuple[])), {
      padding: [32, 32],
    });
  }, [map, zones]);

  return null;
}

type MapContainerProps = Omit<MapViewProps, 'zoom' | 'zones' | 'objects'> &
  Required<Pick<MapViewProps, 'zoom' | 'objects'>> & {
    zones: ManagedZone[];
    polygonDrawRequest: number;
    polygonCancelRequest: number;
    isDrawingPolygon: boolean;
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
          selectedZoneIds={selectedZoneIds}
          onZoneDeselect={onZoneDeselect}
        />
        <FitToServerZones zones={zones} />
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
          <MapObjectMarker
            key={object.id}
            {...object}
            onClick={onObjectClick}
          />
        ))}
      </LeafletMapContainer>
    </Box>
  );
}

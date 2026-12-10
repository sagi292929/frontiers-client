import { Box } from '@mui/material';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
import { useCallback, useEffect, useRef } from 'react';
import { FeatureGroup, MapContainer as LeafletMapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';
import { MapObjectMarker } from './MapObjectMarker';
import type { MapViewProps } from './MapView';
import type { ManagedZone } from './types';
import { ZonePolygon } from './ZonePolygon';

const DEFAULT_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

const DRAW_OPTIONS = {
  polygon: false,
  rectangle: false,
  circle: false,
  circlemarker: false,
  marker: false,
  polyline: false,
};
const EDIT_OPTIONS = { edit: false, remove: false } as const;
const POLYGON_OPTIONS = {
  allowIntersection: false,
  shapeOptions: { color: '#1d4ed8', fillColor: '#3b82f6', fillOpacity: 0.25 },
};

function MapSelectionClear({
  isDrawingPolygon,
  selectedZoneId,
  onZoneDeselect,
}: {
  isDrawingPolygon: boolean;
  selectedZoneId?: string | null;
  onZoneDeselect?: () => void;
}) {
  useMapEvents({
    click: () => {
      if (!isDrawingPolygon && selectedZoneId != null) {
        onZoneDeselect?.();
      }
    },
  });
  return null;
}

function PolygonDrawing({
  request,
  cancelRequest,
  onDrawingChange,
}: {
  request: number;
  cancelRequest: number;
  onDrawingChange: (drawing: boolean) => void;
}) {
  const map = useMap();
  const drawing = useRef<L.Draw.Polygon | null>(null);

  useEffect(() => {
    // The Leaflet Draw typings incorrectly require static Map methods on the map instance.
    const handler = new L.Draw.Polygon(map as L.DrawMap, POLYGON_OPTIONS);
    const onStart = () => onDrawingChange(true);
    const onStop = () => onDrawingChange(false);
    map.on(L.Draw.Event.DRAWSTART, onStart);
    map.on(L.Draw.Event.DRAWSTOP, onStop);
    drawing.current = handler;
    return () => {
      map.off(L.Draw.Event.DRAWSTART, onStart);
      map.off(L.Draw.Event.DRAWSTOP, onStop);
      handler.disable();
      drawing.current = null;
    };
  }, [map, onDrawingChange]);

  useEffect(() => {
    if (request > 0) {
      drawing.current?.enable();
      map.getContainer().focus();
    }
  }, [map, request]);

  useEffect(() => {
    if (cancelRequest > 0) {
      drawing.current?.disable();
    }
  }, [cancelRequest]);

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
  selectedZoneId,
  onZoneSelect,
  onZoneDeselect,
  onObjectClick,
  polygonDrawRequest,
  polygonCancelRequest,
  isDrawingPolygon,
  onPolygonDrawingChange,
  onPolygonCreated,
}: MapContainerProps) {
  const featureGroup = useRef<L.FeatureGroup>(null);

  const handleCreated = useCallback((event: L.DrawEvents.Created) => {
    if (event.layerType !== 'polygon' || !(event.layer instanceof L.Polygon)) {
      console.error('Unexpected layer created while drawing a polygon.', event);
      return;
    }

    const [ring] = event.layer.getLatLngs();
    if (!Array.isArray(ring) || ring.length < 3 || !ring.every((point) => point instanceof L.LatLng)) {
      console.error('Unable to read the drawn polygon coordinates.', event);
      return;
    }
    if (!featureGroup.current) {
      console.error('Unable to transfer the drawn polygon: feature group is unavailable.');
      return;
    }

    onPolygonCreated(ring.map((point) => [point.lat, point.lng]));
    featureGroup.current.removeLayer(event.layer);
  }, [onPolygonCreated]);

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
          selectedZoneId={selectedZoneId}
          onZoneDeselect={onZoneDeselect}
        />
        <FeatureGroup ref={featureGroup}>
          <EditControl position="topright" draw={DRAW_OPTIONS} edit={EDIT_OPTIONS} onCreated={handleCreated} />
        </FeatureGroup>
        <PolygonDrawing
          request={polygonDrawRequest}
          cancelRequest={polygonCancelRequest}
          onDrawingChange={onPolygonDrawingChange}
        />
        {zones.map((zone) => (
          <ZonePolygon
            key={zone.id}
            {...zone}
            selected={zone.id === selectedZoneId}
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

import L from 'leaflet';
import { useCallback, useEffect, useRef } from 'react';
import { FeatureGroup, useMap } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';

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

interface PolygonDrawingProps {
  request: number;
  cancelRequest: number;
  onDrawingChange: (drawing: boolean) => void;
  onCreated: (positions: L.LatLngExpression[]) => void;
}

export function PolygonDrawing({ request, cancelRequest, onDrawingChange, onCreated }: PolygonDrawingProps) {
  const map = useMap();
  const drawing = useRef<L.Draw.Polygon | null>(null);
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

    onCreated(ring.map((point) => [point.lat, point.lng]));
    featureGroup.current.removeLayer(event.layer);
  }, [onCreated]);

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

  return (
    <FeatureGroup ref={featureGroup}>
      <EditControl position="topright" draw={DRAW_OPTIONS} edit={EDIT_OPTIONS} onCreated={handleCreated} />
    </FeatureGroup>
  );
}

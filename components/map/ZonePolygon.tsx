import { Polygon } from 'react-leaflet';
import type { MapZone } from './MapView';

type ZonePolygonProps = MapZone & {
  selected?: boolean;
  onSelect?: (id: string) => void;
};

export function ZonePolygon({
  id,
  positions,
  selected = false,
  color = '#2563eb',
  onSelect,
}: ZonePolygonProps) {
  const fillColor = selected ? '#fb923c' : color;

  return (
    <Polygon
      positions={positions}
      pathOptions={{
        color: selected ? '#c2410c' : color,
        weight: selected ? 3 : 2,
        opacity: 0.9,
        fillColor,
        fillOpacity: selected ? 0.3 : 0.15,
      }}
      eventHandlers={{
        click: () => onSelect?.(id),
      }}
    />
  );
}

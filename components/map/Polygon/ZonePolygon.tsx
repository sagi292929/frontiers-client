import { DomEvent } from 'leaflet';
import type { PathOptions } from 'leaflet';
import { Polygon } from 'react-leaflet';
import type { MapZone } from './types';

type ZonePolygonProps = MapZone & {
  selected?: boolean;
  onSelect?: (id: string, additive: boolean) => void;
  isDraft?: boolean;
};

function getZonePathOptions({
  color,
  selected,
  isDraft,
}: {
  color: string;
  selected: boolean;
  isDraft: boolean;
}): PathOptions {
  if (selected) {
    return {
      color: '#c2410c',
      weight: 3,
      opacity: 0.9,
      fillColor: '#fb923c',
      fillOpacity: 0.3,
    };
  }

  if (isDraft) {
    return {
      color: '#1d4ed8',
      weight: 4,
      opacity: 0.5,
      fillColor: '#3b82f6',
      fillOpacity: 0.25,
    };
  }

  return {
    color,
    weight: 2,
    opacity: 0.9,
    fillColor: color,
    fillOpacity: 0.15,
  };
}

export function ZonePolygon({
  id,
  positions,
  selected = false,
  color = '#2563eb',
  onSelect,
  isDraft = false,
}: ZonePolygonProps) {
  const pathOptions = getZonePathOptions({ color, selected, isDraft });

  return (
    <Polygon
      positions={positions}
      pathOptions={pathOptions}
      eventHandlers={{
        click: (event) => {
          if (onSelect) {
            DomEvent.stopPropagation(event);
            onSelect(id, event.originalEvent.ctrlKey || event.originalEvent.metaKey);
          }
        },
      }}
    />
  );
}

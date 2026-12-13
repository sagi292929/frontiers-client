import L from 'leaflet';
import { Marker } from 'react-leaflet';
import { useMemo } from 'react';
import { getMarkerSymbol, STANDARD_SYMBOL_FILE_ID } from './markerSymbols';
import type { MapObject } from './types';

type ObjectMarkerProps = MapObject & {
  onClick?: (id: string) => void;
  selected?: boolean;
};

class AccessibleMarkerIcon extends L.Icon {
  constructor(iconUrl: string, private readonly label: string, private readonly selected: boolean) {
    super({
      iconUrl,
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      className: selected ? 'marker-selected' : '',
    });
  }

  createIcon(oldIcon?: HTMLElement): HTMLElement {
    const element = super.createIcon(oldIcon);
    element.setAttribute('aria-label', this.selected ? `${this.label}, selected` : this.label);
    element.title = this.label;
    return element;
  }
}

export function ObjectMarker({ id, position, title, file_id = STANDARD_SYMBOL_FILE_ID, onClick, selected = false }: ObjectMarkerProps) {
  const symbol = getMarkerSymbol(file_id);
  const label = title?.trim() ? title : symbol.label;
  const accessibleLabel = selected ? `${label}, selected` : label;
  const icon = useMemo(
    () => new AccessibleMarkerIcon(symbol.url, label, selected),
    [symbol.url, label, selected],
  );

  return (
    <Marker
      position={position}
      icon={icon}
      title={label}
      alt={accessibleLabel}
      keyboard
      eventHandlers={{
        click: (event) => {
          L.DomEvent.stopPropagation(event);
          onClick?.(id);
        },
        keydown: (event) => {
          if (event.originalEvent.key === 'Enter' || event.originalEvent.key === ' ') {
            L.DomEvent.stop(event.originalEvent);
            if (event.originalEvent.key === 'Enter') {
              onClick?.(id);
            }
          }
        },
        keyup: (event) => {
          if (event.originalEvent.key === ' ') {
            L.DomEvent.stop(event.originalEvent);
            onClick?.(id);
          }
        },
      }}
    />
  );
}

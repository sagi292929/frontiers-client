import L from 'leaflet';
import { Marker } from 'react-leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import type { MapObject } from './MapView';

type MapObjectMarkerProps = MapObject & {
  onClick?: (id: string) => void;
};

const STANDARD_PIN = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const JEEP_SYMBOL = L.divIcon({
  className: '',
  html: `
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="18" fill="#166534" stroke="#fff" stroke-width="2"/>
      <path d="M8 22h3l2-6h13l5 6h2v7h-3a4 4 0 0 0-8 0h-4a4 4 0 0 0-8 0H8z" fill="#fff"/>
      <path d="M15 18h5v4h-7zm7 0h3l3 4h-6z" fill="#166534"/>
      <circle cx="14" cy="29" r="2.5" fill="#166534" stroke="#fff" stroke-width="1.5"/>
      <circle cx="26" cy="29" r="2.5" fill="#166534" stroke="#fff" stroke-width="1.5"/>
    </svg>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export function MapObjectMarker({ id, position, type = 'standard', title, onClick }: MapObjectMarkerProps) {
  const label = title ?? id;

  return (
    <Marker
      position={position}
      icon={type === 'jeep' ? JEEP_SYMBOL : STANDARD_PIN}
      title={label}
      alt={label}
      keyboard
      eventHandlers={{
        click: () => onClick?.(id),
      }}
    />
  );
}

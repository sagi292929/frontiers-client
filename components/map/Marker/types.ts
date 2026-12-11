import type { LatLngExpression } from 'leaflet';

export interface MapObject {
  id: string;
  position: LatLngExpression;
  type?: 'standard' | 'jeep';
  title?: string;
}

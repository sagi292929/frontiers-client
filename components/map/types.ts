import type { LatLngExpression } from 'leaflet';

export interface MapZone {
  id: string;
  positions: LatLngExpression[];
  color?: string;
}

export type ManagedZone = MapZone & { source: 'server' | 'draft' };

export interface MapObject {
  id: string;
  position: LatLngExpression;
  type?: 'standard' | 'jeep';
  title?: string;
}

import type { LatLngExpression } from 'leaflet';

export interface MapObject {
  id: string;
  position: LatLngExpression;
  isStandard?: boolean;
  title?: string;
  file_id?: number;
}

export type ManagedObject = MapObject & { source: 'server' | 'draft' };

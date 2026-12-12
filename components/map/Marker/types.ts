import type { LatLngExpression } from 'leaflet';
import type { MarkerSymbol } from './markerSymbols';

export interface MapObject {
  id: string;
  position: LatLngExpression;
  type?: 'standard' | 'jeep';
  title?: string;
  symbol?: MarkerSymbol;
}

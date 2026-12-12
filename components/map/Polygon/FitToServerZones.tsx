import { latLngBounds } from 'leaflet';
import type { LatLngTuple } from 'leaflet';
import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import type { ManagedZone } from './types';

export function FitToServerZones({ zones }: { zones: ManagedZone[] }) {
  const map = useMap();
  const fitted = useRef(false);

  useEffect(() => {
    const serverZones = zones.filter((zone) => zone.source === 'server');
    if (fitted.current || serverZones.length === 0) {
      return;
    }
    fitted.current = true;
    map.fitBounds(latLngBounds(serverZones.flatMap((zone) => zone.positions as LatLngTuple[])), {
      padding: [32, 32],
    });
  }, [map, zones]);

  return null;
}

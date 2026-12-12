import { latLng } from 'leaflet';
import { API_BASE_URL } from '../../../src/config/api';
import type { ManagedZone, MapZone } from './types';

const ZONES_URL = `${API_BASE_URL}/api/zones`;

export async function getZones(): Promise<MapZone[]> {
  console.log('[getZones] request:', JSON.stringify({ method: 'GET', url: ZONES_URL }, null, 2));
  const response = await fetch(ZONES_URL, { method: 'GET', headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`getZones failed: ${response.status} ${response.statusText}`);
  }
  const data: unknown = await response.json();
  console.log('[getZones] response:', JSON.stringify({ status: response.status, body: data }, null, 2));
  const zones = Array.isArray(data) ? data : (data as { zones?: unknown } | null)?.zones;
  if (!Array.isArray(zones)) {
    throw new Error('getZones failed: unexpected response format.');
  }
  return zones as MapZone[];
}

export interface SaveZonesRequestBody {
  zones: Array<{
    id: string;
    color?: string;
    positions: Array<{ lat: number; lng: number }>;
  }>;
}

export function toSaveZonesRequest(polygons: ManagedZone[]): SaveZonesRequestBody {
  return {
    zones: polygons.map(({ id, color, positions }) => ({
      id,
      ...(color ? { color } : {}),
      positions: positions.map((position) => {
        const { lat, lng } = latLng(position as Parameters<typeof latLng>[0]);
        return { lat, lng };
      }),
    })),
  };
}

// HTTP has no CREATE verb; POST is the standard method for creating resources.
export async function saveZones(polygons: ManagedZone[]): Promise<void> {
  const body = toSaveZonesRequest(polygons);
  const request = {
    method: 'POST',
    url: ZONES_URL,
    headers: { 'Content-Type': 'application/json' },
    body,
  };
  console.log('[saveZones] request:', JSON.stringify(request, null, 2));
  const response = await fetch(ZONES_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`saveZones failed: ${response.status} ${response.statusText}`);
  }
  console.log('[saveZones] response:', JSON.stringify({ status: response.status }, null, 2));
}

export interface DeleteZonesRequestBody {
  zoneIds: string[];
}

export function toDeleteZonesRequest(polygons: ManagedZone[]): DeleteZonesRequestBody {
  return { zoneIds: polygons.map((polygon) => polygon.id) };
}

export async function deleteZones(polygons: ManagedZone[]): Promise<void> {
  const body = toDeleteZonesRequest(polygons);
  const request = {
    method: 'DELETE',
    url: ZONES_URL,
    headers: { 'Content-Type': 'application/json' },
    body,
  };
  console.log('[deleteZones] request:', JSON.stringify(request, null, 2));
  const response = await fetch(ZONES_URL, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`deleteZones failed: ${response.status} ${response.statusText}`);
  }
  console.log('[deleteZones] response:', JSON.stringify({ status: response.status }, null, 2));
}

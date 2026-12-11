import { latLng } from 'leaflet';
import type { ManagedZone, MapZone } from './types';

const MOCK_SERVER_ZONES: MapZone[] = [
  {
    id: 'zone-mock-1',
    color: '#16a34a',
    positions: [[32.09, 34.77], [32.09, 34.82], [32.05, 34.82], [32.05, 34.77]],
  },
  {
    id: 'zone-mock-2',
    color: '#dc2626',
    positions: [[31.79, 35.19], [31.79, 35.24], [31.75, 35.25], [31.74, 35.2]],
  },
  {
    id: 'zone-mock-3',
    color: '#9333ea',
    positions: [[32.83, 34.97], [32.84, 35.03], [32.8, 35.05], [32.78, 34.99], [32.79, 34.95]],
  },
];

export async function getZones(): Promise<MapZone[]> {
  const request = { method: 'GET', url: '/api/zones' };
  console.log('[getZones] request:', JSON.stringify(request, null, 2));
  await new Promise((resolve) => setTimeout(resolve, 300));
  const response = { status: 200, body: { zones: MOCK_SERVER_ZONES } };
  console.log('[getZones] response:', JSON.stringify(response, null, 2));
  return response.body.zones.map((zone) => ({ ...zone, positions: [...zone.positions] }));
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
  const request = {
    method: 'POST',
    url: '/api/zones',
    headers: { 'Content-Type': 'application/json' },
    body: toSaveZonesRequest(polygons),
  };
  // Mock success until the server API is available; no data is persisted.
  console.log('[saveZones] request:', JSON.stringify(request, null, 2));
}

export interface DeleteZonesRequestBody {
  zoneIds: string[];
}

export function toDeleteZonesRequest(polygons: ManagedZone[]): DeleteZonesRequestBody {
  return { zoneIds: polygons.map((polygon) => polygon.id) };
}

export async function deleteZones(polygons: ManagedZone[]): Promise<void> {
  const request = {
    method: 'DELETE',
    url: '/api/zones',
    headers: { 'Content-Type': 'application/json' },
    body: toDeleteZonesRequest(polygons),
  };
  // Mock success until the server API is available; no data is persisted.
  console.log('[deleteZones] request:', JSON.stringify(request, null, 2));
}

import { latLng } from 'leaflet';
import { API_BASE_URL } from '../../../src/config/api';
import type { MapObject } from './types';

const MARKER_URL = `${API_BASE_URL}/api/markers`;

export async function getMarkers(): Promise<MapObject[]> {
  console.log('[getMarkers] request:', JSON.stringify({ method: 'GET', url: MARKER_URL }, null, 2));
  const response = await fetch(MARKER_URL, { method: 'GET', headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`getMarkers failed: ${response.status} ${response.statusText}`);
  }
  const data: unknown = await response.json();
  console.log('[getMarkers] response:', JSON.stringify({ status: response.status, body: data }, null, 2));
  const markers = Array.isArray(data) ? data : (data as { markers?: unknown } | null)?.markers;
  if (!Array.isArray(markers)) {
    throw new Error('getMarkers failed: unexpected response format.');
  }
  return markers as MapObject[];
}

export interface SaveMarkersRequestBody {
  markers: Array<{
    id: string;
    position: { lat: number; lng: number };
    isStandard?: boolean;
    title?: string;
    file_id?: number;
  }>;
}

export function toSaveMarkersRequest(markers: MapObject[]): SaveMarkersRequestBody {
  return {
    markers: markers.map(({ id, position, isStandard, title, file_id }) => {
      const { lat, lng } = latLng(position);
      return {
        id,
        position: { lat, lng },
        ...(isStandard !== undefined ? { isStandard } : {}),
        ...(title !== undefined ? { title } : {}),
        ...(file_id !== undefined ? { file_id } : {}),
      };
    }),
  };
}

export async function saveMarkers(markers: MapObject[]): Promise<void> {
  const body = toSaveMarkersRequest(markers);
  const request = {
    method: 'POST',
    url: MARKER_URL,
    headers: { 'Content-Type': 'application/json' },
    body,
  };
  console.log('[saveMarkers] request:', JSON.stringify(request, null, 2));
  const response = await fetch(MARKER_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`saveMarkers failed: ${response.status} ${response.statusText}`);
  }
  console.log('[saveMarkers] response:', JSON.stringify({ status: response.status }, null, 2));
}

export interface DeleteMarkersRequestBody {
  markerIds: string[];
}

export function toDeleteMarkersRequest(markers: MapObject[]): DeleteMarkersRequestBody {
  return { markerIds: markers.map((marker) => marker.id) };
}

export async function deleteMarkers(markers: MapObject[]): Promise<void> {
  const body = toDeleteMarkersRequest(markers);
  const request = {
    method: 'DELETE',
    url: MARKER_URL,
    headers: { 'Content-Type': 'application/json' },
    body,
  };
  console.log('[deleteMarkers] request:', JSON.stringify(request, null, 2));
  const response = await fetch(MARKER_URL, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`deleteMarkers failed: ${response.status} ${response.statusText}`);
  }
  console.log('[deleteMarkers] response:', JSON.stringify({ status: response.status }, null, 2));
}

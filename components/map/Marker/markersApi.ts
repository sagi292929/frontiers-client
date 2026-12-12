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

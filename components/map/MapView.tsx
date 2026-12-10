import { Box, Card } from '@mui/material';
import type { LatLngExpression } from 'leaflet';
import { useCallback, useEffect, useRef, useState } from 'react';
import { DeleteAllPolygonsDialog } from './DeleteAllPolygonsDialog';
import { MapContainer } from './MapContainer';
import { MapTools } from './MapTools';
import type { ManagedZone, MapObject, MapZone } from './types';

const EMPTY_ZONES: MapZone[] = [];

function deletePolygons(_polygons: ManagedZone[]): void {
  // Server deletion will be implemented when the API is available.
}

export interface MapViewProps {
  center: LatLngExpression;
  zoom?: number;
  zones?: MapZone[];
  objects?: MapObject[];
  selectedZoneId?: string | null;
  onZoneSelect?: (id: string) => void;
  onZoneDeselect?: () => void;
  onObjectClick?: (id: string) => void;
}

export function MapView({
  center,
  zoom = 13,
  zones = EMPTY_ZONES,
  objects = [],
  selectedZoneId,
  onZoneSelect,
  onZoneDeselect,
  onObjectClick,
}: MapViewProps) {
  const [polygonDrawRequest, setPolygonDrawRequest] = useState(0);
  const [polygonCancelRequest, setPolygonCancelRequest] = useState(0);
  const [isDrawingPolygon, setIsDrawingPolygon] = useState(false);
  const [localSelectedZoneId, setLocalSelectedZoneId] = useState<string | null>(null);
  const [polygonDeleteMessage, setPolygonDeleteMessage] = useState('');
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const activeSelectedZoneId = selectedZoneId === undefined ? localSelectedZoneId : selectedZoneId;
  const [draftZones, setDraftZones] = useState<ManagedZone[]>(() =>
    zones.map((zone) => ({ ...zone, source: 'server' })),
  );
  useEffect(() => {
    setDraftZones((current) => [
      ...zones.map((zone): ManagedZone => ({ ...zone, source: 'server' })),
      ...current.filter((zone) => zone.source === 'draft'),
    ]);
  }, [zones]);

  const handlePolygonCreated = useCallback((positions: LatLngExpression[]) => {
    const id = `draft-${Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
      part.toString(16).padStart(8, '0'),
    ).join('')}`;
    setDraftZones((current) => [...current, { id, positions, source: 'draft' }]);
  }, []);

  const handleZoneSelect = useCallback((id: string) => {
    if (selectedZoneId === undefined) {
      setLocalSelectedZoneId(id);
    }
    onZoneSelect?.(id);
  }, [onZoneSelect, selectedZoneId]);

  const handleZoneDeselect = useCallback(() => {
    if (selectedZoneId === undefined) {
      setLocalSelectedZoneId(null);
    }
    onZoneDeselect?.();
  }, [onZoneDeselect, selectedZoneId]);

  const handleDeleteZones = (zonesToDelete: ManagedZone[]) => {
    const draftIds = new Set(zonesToDelete.filter((zone) => zone.source === 'draft').map((zone) => zone.id));
    const serverZones = zonesToDelete.filter((zone) => zone.source === 'server');

    if (serverZones.length > 0) {
      deletePolygons(serverZones);
      setPolygonDeleteMessage('Server polygon deletion is not available yet. Server polygons remain on the map.');
    } else {
      setPolygonDeleteMessage('');
    }

    if (draftIds.size > 0) {
      setDraftZones((current) => current.filter((zone) => zone.source !== 'draft' || !draftIds.has(zone.id)));
      if (activeSelectedZoneId != null && draftIds.has(activeSelectedZoneId)) {
        handleZoneDeselect();
      }
    }
  };

  const handleDeletePolygon = () => {
    setPolygonDeleteMessage('');
    if (activeSelectedZoneId == null) {
      deleteDialog.current?.showModal();
      return;
    }

    const selected = draftZones.find((zone) => zone.id === activeSelectedZoneId);
    if (selected) {
      handleDeleteZones([selected]);
    } else {
      setPolygonDeleteMessage('The selected polygon is no longer on the map.');
    }
  };

  return (
    <Box
      component="main"
      sx={{
        boxSizing: 'border-box',
        display: 'grid',
        minHeight: '100vh',
        placeItems: 'center',
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <Card
        component="section"
        aria-label="Interactive map"
        sx={{
          width: '100%',
          maxWidth: 1440,
          p: { xs: 1.5, sm: 2 },
          border: '1px solid',
          borderColor: 'rgba(255, 255, 255, 0.12)',
          borderRadius: 3,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 280px' },
            gap: 2,
          }}
        >
          <MapContainer
            center={center}
            zoom={zoom}
            zones={draftZones}
            objects={objects}
            selectedZoneId={activeSelectedZoneId}
            onZoneSelect={handleZoneSelect}
            onZoneDeselect={handleZoneDeselect}
            isDrawingPolygon={isDrawingPolygon}
            onObjectClick={onObjectClick}
            polygonDrawRequest={polygonDrawRequest}
            polygonCancelRequest={polygonCancelRequest}
            onPolygonDrawingChange={setIsDrawingPolygon}
            onPolygonCreated={handlePolygonCreated}
          />
          <MapTools
            objects={objects}
            hasPolygons={draftZones.length > 0}
            onAddPolygon={() => setPolygonDrawRequest((request) => request + 1)}
            onDeletePolygon={handleDeletePolygon}
            onCancelPolygon={() => setPolygonCancelRequest((request) => request + 1)}
            isDrawingPolygon={isDrawingPolygon}
            polygonDeleteMessage={polygonDeleteMessage}
          />
        </Box>
      </Card>
      <DeleteAllPolygonsDialog dialogRef={deleteDialog} onConfirm={() => handleDeleteZones(draftZones)} />
    </Box>
  );
}

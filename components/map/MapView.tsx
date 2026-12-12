import { Box, Card } from '@mui/material';
import type { LatLngExpression } from 'leaflet';
import { useCallback, useRef, useState } from 'react';
import { DeleteAllPolygonsDialog } from './Polygon/DeleteAllPolygonsDialog';
import { MapContainer } from './MapContainer';
import { MapTools } from './MapTools';
import { usePolygons } from './Polygon/usePolygons';
import type { MapZone } from './Polygon/types';
import type { MapObject } from './Marker/types';
import type { MarkerSymbol } from './Marker/markerSymbols';
import { DeleteAllMarkersDialog } from './Marker/DeleteAllMarkersDialog';

const EMPTY_ZONES: MapZone[] = [];

export interface MapViewProps {
  center: LatLngExpression;
  zoom?: number;
  zones?: MapZone[];
  objects?: MapObject[];
  selectedZoneIds?: string[];
  onZoneSelect?: (id: string, additive: boolean) => void;
  onZoneDeselect?: () => void;
  onServerZonesDeleted?: (zoneIds: string[]) => void;
  onObjectClick?: (id: string) => void;
}

export function MapView({
  center,
  zoom = 13,
  zones = EMPTY_ZONES,
  objects = [],
  selectedZoneIds,
  onZoneSelect,
  onZoneDeselect,
  onServerZonesDeleted,
  onObjectClick,
}: MapViewProps) {
  const [draftObjects, setDraftObjects] = useState<MapObject[]>([]);
  const [isPlacingMarker, setIsPlacingMarker] = useState(false);
  const [isSelectingMarker, setIsSelectingMarker] = useState(false);
  const [selectedMarkerSymbol, setSelectedMarkerSymbol] = useState<MarkerSymbol | null>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [hiddenObjectIds, setHiddenObjectIds] = useState<Set<string>>(() => new Set());
  const markerDeleteDialog = useRef<HTMLDialogElement>(null);
  const allObjects = [...objects.filter((object) => !hiddenObjectIds.has(object.id)), ...draftObjects];
  const selectedMarker = allObjects.find((object) => object.id === selectedMarkerId);
  const {
    managedZones,
    activeSelectedZoneIds,
    polygonDrawRequest,
    polygonCancelRequest,
    isDrawingPolygon,
    isDeletingPolygons,
    isSavingPolygons,
    hasDraftZones,
    polygonDeleteMessage,
    deleteDialog,
    handleSavePolygons,
    setIsDrawingPolygon,
    handlePolygonCreated,
    handleZoneSelect,
    handleZoneDeselect,
    handleDeletePolygon,
    handleDeleteAllPolygons,
    handleAddPolygon,
    handleCancelPolygon,
  } = usePolygons({ zones, selectedZoneIds, onZoneSelect, onZoneDeselect, onServerZonesDeleted });

  const handleMarkerPlaced = useCallback((position: LatLngExpression) => {
    if (!selectedMarkerSymbol) {
      console.error('Unable to place marker: no symbol is selected.');
      return;
    }
    const id = `draft-${Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
      part.toString(16).padStart(8, '0'),
    ).join('')}`;
    setDraftObjects((current) => [...current, { id, position, symbol: selectedMarkerSymbol, title: selectedMarkerSymbol.label }]);
    setIsPlacingMarker(false);
    setSelectedMarkerSymbol(null);
  }, [selectedMarkerSymbol]);
  const handleCancelMarker = useCallback(() => {
    setIsSelectingMarker(false);
    setIsPlacingMarker(false);
    setSelectedMarkerSymbol(null);
  }, []);
  const handleSelectMarker = useCallback((symbol: MarkerSymbol) => {
    setSelectedMarkerSymbol(symbol);
    setIsSelectingMarker(false);
    setIsPlacingMarker(true);
  }, []);
  const handleMarkerClick = useCallback((id: string) => {
    if (isDrawingPolygon) {
      return;
    }
    setSelectedMarkerId(id);
    onObjectClick?.(id);
  }, [isDrawingPolygon, onObjectClick]);
  const removeMarkers = (ids: Set<string>) => {
    setHiddenObjectIds((current) => new Set([...current, ...objects.filter((object) => ids.has(object.id)).map((object) => object.id)]));
    setDraftObjects((current) => current.filter((object) => !ids.has(object.id)));
    setSelectedMarkerId(null);
  };
  const handleDeleteMarker = () => {
    if (selectedMarker) {
      removeMarkers(new Set([selectedMarker.id]));
    } else {
      markerDeleteDialog.current?.showModal();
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
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 360px' },
            gap: 2,
          }}
        >
          <MapContainer
            center={center}
            zoom={zoom}
            zones={managedZones}
            objects={allObjects}
            selectedZoneIds={activeSelectedZoneIds}
            onZoneSelect={handleZoneSelect}
            onZoneDeselect={handleZoneDeselect}
            isDrawingPolygon={isDrawingPolygon}
            isPlacingMarker={isPlacingMarker}
            onMarkerPlaced={handleMarkerPlaced}
            onCancelMarker={handleCancelMarker}
            onObjectClick={handleMarkerClick}
            selectedMarkerId={selectedMarker?.id ?? null}
            onMarkerDeselect={() => setSelectedMarkerId(null)}
            polygonDrawRequest={polygonDrawRequest}
            polygonCancelRequest={polygonCancelRequest}
            onPolygonDrawingChange={setIsDrawingPolygon}
            onPolygonCreated={handlePolygonCreated}
          />
          <MapTools
            objects={allObjects}
            hasZones={managedZones.length > 0}
            onAddPolygon={handleAddPolygon}
            onDeletePolygon={handleDeletePolygon}
            onSavePolygon={() => { void handleSavePolygons(); }}
            onCancelPolygon={handleCancelPolygon}
            hasDraftZones={hasDraftZones}
            isDrawingPolygon={isDrawingPolygon}
            isPlacingMarker={isPlacingMarker}
            isSelectingMarker={isSelectingMarker}
            onAddMarker={() => setIsSelectingMarker(true)}
            onSelectMarker={handleSelectMarker}
            onCancelMarker={handleCancelMarker}
            onDeleteMarker={handleDeleteMarker}
            isDeletingPolygons={isDeletingPolygons}
            isSavingPolygons={isSavingPolygons}
            polygonDeleteMessage={polygonDeleteMessage}
          />
        </Box>
      </Card>
      <DeleteAllPolygonsDialog dialogRef={deleteDialog} onConfirm={handleDeleteAllPolygons} />
      <DeleteAllMarkersDialog dialogRef={markerDeleteDialog} onConfirm={() => removeMarkers(new Set(allObjects.map((object) => object.id)))} />
    </Box>
  );
}

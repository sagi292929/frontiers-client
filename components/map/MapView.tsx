import { Box, Card } from '@mui/material';
import type { LatLngExpression } from 'leaflet';
import { DeleteAllPolygonsDialog } from './Polygon/DeleteAllPolygonsDialog';
import { MapContainer } from './MapContainer';
import { MapTools } from './MapTools';
import { usePolygons } from './Polygon/usePolygons';
import type { MapZone } from './Polygon/types';
import type { MapObject } from './Marker/types';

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
            zones={managedZones}
            objects={objects}
            selectedZoneIds={activeSelectedZoneIds}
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
            hasSelectedZones={activeSelectedZoneIds.length > 0}
            onAddPolygon={handleAddPolygon}
            onDeletePolygon={handleDeletePolygon}
            onSavePolygon={() => { void handleSavePolygons(); }}
            onCancelPolygon={handleCancelPolygon}
            hasDraftZones={hasDraftZones}
            isDrawingPolygon={isDrawingPolygon}
            isDeletingPolygons={isDeletingPolygons}
            isSavingPolygons={isSavingPolygons}
            polygonDeleteMessage={polygonDeleteMessage}
          />
        </Box>
      </Card>
      <DeleteAllPolygonsDialog dialogRef={deleteDialog} onConfirm={handleDeleteAllPolygons} />
    </Box>
  );
}

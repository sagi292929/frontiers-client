import { Box, Divider, Stack, Typography } from '@mui/material';
import type { ReactElement } from 'react';
import { MapData } from './MapData';
import { PolygonTools } from './Polygon/PolygonTools';
import { MarkerTools } from './Marker/MarkerTools';
import type { MapObject } from './Marker/types';

interface MapToolsProps {
  objects: MapObject[];
  hasZones: boolean;
  onAddPolygon: () => void;
  onDeletePolygon: () => void;
  onSavePolygon: () => void;
  onCancelPolygon: () => void;
  hasDraftZones: boolean;
  isDrawingPolygon: boolean;
  isDeletingPolygons: boolean;
  isSavingPolygons: boolean;
  polygonDeleteMessage: string;
  isPlacingMarker: boolean;
  isSelectingMarker: boolean;
  onAddMarker: () => void;
  onSelectMarker: (fileId: number) => void;
  onCancelMarker: () => void;
  onDeleteMarker: () => void;
  onSaveMarker: () => void;
  hasDraftMarkers: boolean;
  isSavingMarkers: boolean;
  isDeletingMarkers: boolean;
  markerSaveMessage: string;
}

export function MapTools({ objects, hasZones, onAddPolygon, onDeletePolygon, onSavePolygon, onCancelPolygon, hasDraftZones, isDrawingPolygon, isDeletingPolygons, isSavingPolygons, polygonDeleteMessage, isPlacingMarker, isSelectingMarker, onAddMarker, onSelectMarker, onCancelMarker, onDeleteMarker, onSaveMarker, hasDraftMarkers, isSavingMarkers, isDeletingMarkers, markerSaveMessage }: MapToolsProps): ReactElement {
  return (
    <Box
      component="aside"
      aria-label="Map controls"
      sx={{
        boxSizing: 'border-box',
        minWidth: 0,
        minHeight: { xs: 180, md: 'min(70vh, 720px)' },
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        bgcolor: 'action.hover',
        p: 2.5,
      }}
    >
      <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 600 }}>
        Map tools
      </Typography>
      <Stack spacing={2} divider={<Divider />} sx={{ mt: 2 }}>
        <PolygonTools hasZones={hasZones} onAdd={onAddPolygon} onDelete={onDeletePolygon} onSave={onSavePolygon} onCancel={onCancelPolygon} hasDrafts={hasDraftZones} isDrawing={isDrawingPolygon} isDeleting={isDeletingPolygons} isSaving={isSavingPolygons} deleteMessage={polygonDeleteMessage} isPlacingMarker={isPlacingMarker || isSelectingMarker} />
        <MarkerTools hasMarkers={objects.length > 0} onAdd={onAddMarker} onDelete={onDeleteMarker} onSave={onSaveMarker} hasDrafts={hasDraftMarkers} isSaving={isSavingMarkers} isDeleting={isDeletingMarkers} saveMessage={markerSaveMessage} onSelectSymbol={onSelectMarker} onCancel={onCancelMarker} isPlacing={isPlacingMarker} isSelecting={isSelectingMarker} isDrawingPolygon={isDrawingPolygon} />
        <Box component="section">
          <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Map Data
          </Typography>
          <MapData objects={objects} />
        </Box>
      </Stack>
    </Box>
  );
}

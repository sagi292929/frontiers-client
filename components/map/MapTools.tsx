import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import type { ReactElement } from 'react';
import { useId } from 'react';
import { MapData } from './MapData';
import { PolygonTools } from './Polygon/PolygonTools';
import { MarkerIconSelector } from './Marker/MarkerIconSelector';
import type { MarkerSymbol } from './Marker/markerSymbols';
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
  onSelectMarker: (symbol: MarkerSymbol) => void;
  onCancelMarker: () => void;
  onDeleteMarker: () => void;
}

export function MapTools({ objects, hasZones, onAddPolygon, onDeletePolygon, onSavePolygon, onCancelPolygon, hasDraftZones, isDrawingPolygon, isDeletingPolygons, isSavingPolygons, polygonDeleteMessage, isPlacingMarker, isSelectingMarker, onAddMarker, onSelectMarker, onCancelMarker, onDeleteMarker }: MapToolsProps): ReactElement {
  const markerInstructionsId = useId();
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
        <Box component="section">
          <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Object
          </Typography>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Button type="button" aria-label="Add object" aria-describedby={markerInstructionsId} aria-expanded={isSelectingMarker} onClick={onAddMarker} disabled={isSelectingMarker || isPlacingMarker || isDrawingPolygon}>Add</Button>
            <Button type="button" onClick={onDeleteMarker} disabled={objects.length === 0} aria-label="Delete object">Delete</Button>
            <Button type="button" disabled>Save</Button>
            {isPlacingMarker && <Button type="button" onClick={onCancelMarker} aria-label="Cancel adding object">Cancel</Button>}
          </Stack>
          {isSelectingMarker && <MarkerIconSelector onSelect={onSelectMarker} onCancel={onCancelMarker} />}
          <Typography id={markerInstructionsId} role="status" variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {isPlacingMarker
              ? 'Click the map to place a marker, or press Enter to place it at the map center. Press Escape or Cancel to stop.'
              : 'Marker changes apply to this map only and are not saved to the server.'}
          </Typography>
        </Box>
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

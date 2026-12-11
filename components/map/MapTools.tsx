import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import type { ReactElement } from 'react';
import { MapData } from './MapData';
import { PolygonTools } from './Polygon/PolygonTools';
import type { MapObject } from './Marker/types';

interface MapToolsProps {
  objects: MapObject[];
  hasSelectedZones: boolean;
  onAddPolygon: () => void;
  onDeletePolygon: () => void;
  onSavePolygon: () => void;
  onCancelPolygon: () => void;
  hasDraftZones: boolean;
  isDrawingPolygon: boolean;
  isDeletingPolygons: boolean;
  isSavingPolygons: boolean;
  polygonDeleteMessage: string;
}

export function MapTools({ objects, hasSelectedZones, onAddPolygon, onDeletePolygon, onSavePolygon, onCancelPolygon, hasDraftZones, isDrawingPolygon, isDeletingPolygons, isSavingPolygons, polygonDeleteMessage }: MapToolsProps): ReactElement {
  return (
    <Box
      component="aside"
      aria-label="Map controls"
      sx={{
        boxSizing: 'border-box',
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
        <PolygonTools hasSelection={hasSelectedZones} onAdd={onAddPolygon} onDelete={onDeletePolygon} onSave={onSavePolygon} onCancel={onCancelPolygon} hasDrafts={hasDraftZones} isDrawing={isDrawingPolygon} isDeleting={isDeletingPolygons} isSaving={isSavingPolygons} deleteMessage={polygonDeleteMessage} />
        <Box component="section">
          <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
            Object
          </Typography>
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            <Button type="button" aria-label="Add object">Add</Button>
            <Button type="button" disabled aria-label="Delete object">Delete</Button>
            <Button type="button" disabled>Save</Button>
          </Stack>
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

import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import { useId } from 'react';
import type { ReactElement } from 'react';
import { MapData } from './MapData';
import type { MapObject } from './types';

interface MapToolsProps {
  objects: MapObject[];
  hasPolygons: boolean;
  onAddPolygon: () => void;
  onDeletePolygon: () => void;
  onCancelPolygon: () => void;
  isDrawingPolygon: boolean;
  polygonDeleteMessage: string;
}

function ActionSection({
  title,
  onAdd,
  onDelete,
  onCancel,
  isDrawing = false,
  deleteEnabled = false,
  deleteMessage,
}: {
  title: string;
  onAdd?: () => void;
  onDelete?: () => void;
  onCancel?: () => void;
  isDrawing?: boolean;
  deleteEnabled?: boolean;
  deleteMessage?: string;
}) {
  const instructionsId = useId();
  const isPolygon = title === 'Polygon';
  return (
    <Box component="section">
      <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button
          type="button"
          onClick={onAdd}
          disabled={isDrawing}
          aria-label={`Add ${title.toLowerCase()}`}
          aria-describedby={isPolygon ? instructionsId : undefined}
        >
          Add
        </Button>
        <Button type="button" onClick={onDelete} disabled={!deleteEnabled} aria-label={`Delete ${title.toLowerCase()}`}>Delete</Button>
        <Button type="button" disabled>Save</Button>
        {isDrawing && (
          <Button type="button" onClick={onCancel} aria-describedby={instructionsId}>Cancel</Button>
        )}
      </Stack>
      {isPolygon && (
        <Typography id={instructionsId} variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {isDrawing
            ? 'Click the first point to finish, or use Cancel or escape'
            : 'Click Add in order to start draw a Polygon on the Map'}
        </Typography>
      )}
      {isPolygon && (
        <Typography role="status" variant="body2" color="text.secondary">
          {deleteMessage}
        </Typography>
      )}
    </Box>
  );
}

export function MapTools({ objects, hasPolygons, onAddPolygon, onDeletePolygon, onCancelPolygon, isDrawingPolygon, polygonDeleteMessage }: MapToolsProps): ReactElement {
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
        <ActionSection title="Polygon" onAdd={onAddPolygon} onDelete={onDeletePolygon} onCancel={onCancelPolygon} isDrawing={isDrawingPolygon} deleteEnabled={hasPolygons} deleteMessage={polygonDeleteMessage} />
        <ActionSection title="Object" />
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

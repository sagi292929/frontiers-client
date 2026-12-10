import { Box, Button, Divider, Stack, Typography } from '@mui/material';
import { useId } from 'react';
import type { ReactElement } from 'react';
import { MapData } from './MapData';
import type { MapObject } from './MapView';

interface MapToolsProps {
  objects: MapObject[];
  onAddPolygon: () => void;
  onCancelPolygon: () => void;
  isDrawingPolygon: boolean;
}

function ActionSection({
  title,
  onAdd,
  onCancel,
  isDrawing = false,
}: {
  title: string;
  onAdd?: () => void;
  onCancel?: () => void;
  isDrawing?: boolean;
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
        <Button type="button" disabled>Delete</Button>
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
    </Box>
  );
}

export function MapTools({ objects, onAddPolygon, onCancelPolygon, isDrawingPolygon }: MapToolsProps): ReactElement {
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
        <ActionSection title="Polygon" onAdd={onAddPolygon} onCancel={onCancelPolygon} isDrawing={isDrawingPolygon} />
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

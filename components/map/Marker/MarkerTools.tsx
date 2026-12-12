import { Box, Button, Stack, Typography } from '@mui/material';
import { useId } from 'react';
import { MarkerIconSelector } from './MarkerIconSelector';

interface MarkerToolsProps {
  hasMarkers: boolean;
  onAdd: () => void;
  onDelete: () => void;
  onSelectSymbol: (fileId: number) => void;
  onCancel: () => void;
  isPlacing: boolean;
  isSelecting: boolean;
  isDrawingPolygon: boolean;
}

export function MarkerTools({ hasMarkers, onAdd, onDelete, onSelectSymbol, onCancel, isPlacing, isSelecting, isDrawingPolygon }: MarkerToolsProps) {
  const instructionsId = useId();

  return (
    <Box component="section">
      <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        Object
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button type="button" aria-label="Add object" aria-describedby={instructionsId} aria-expanded={isSelecting} onClick={onAdd} disabled={isSelecting || isPlacing || isDrawingPolygon}>Add</Button>
        <Button type="button" onClick={onDelete} disabled={!hasMarkers} aria-label="Delete object">Delete</Button>
        <Button type="button" disabled>Save</Button>
        {isPlacing && <Button type="button" onClick={onCancel} aria-label="Cancel adding object">Cancel</Button>}
      </Stack>
      {isSelecting && <MarkerIconSelector onSelect={onSelectSymbol} onCancel={onCancel} />}
      <Typography id={instructionsId} role="status" variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {isPlacing
          ? 'Click the map to place a marker, or press Enter to place it at the map center. Press Escape or Cancel to stop.'
          : 'Marker changes apply to this map only and are not saved to the server.'}
      </Typography>
    </Box>
  );
}

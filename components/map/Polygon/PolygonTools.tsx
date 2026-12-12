import { Box, Button, Stack, Typography } from '@mui/material';
import { useId } from 'react';

interface PolygonToolsProps {
  hasZones: boolean;
  onAdd: () => void;
  onDelete: () => void;
  onSave: () => void;
  onCancel: () => void;
  hasDrafts: boolean;
  isDrawing: boolean;
  isDeleting: boolean;
  isSaving: boolean;
  deleteMessage: string;
  isPlacingMarker: boolean;
}

export function PolygonTools({ hasZones, onAdd, onDelete, onSave, onCancel, hasDrafts, isDrawing, isDeleting, isSaving, deleteMessage, isPlacingMarker }: PolygonToolsProps) {
  const instructionsId = useId();

  return (
    <Box component="section">
      <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        Polygon
      </Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
        <Button type="button" onClick={onAdd} disabled={isDrawing || isPlacingMarker} aria-label="Add polygon" aria-describedby={instructionsId}>
          Add
        </Button>
        <Button type="button" onClick={onDelete} disabled={!hasZones || isDeleting || isSaving} aria-label="Delete polygon">Delete</Button>
        <Button type="button" onClick={onSave} disabled={!hasDrafts || isSaving || isDeleting} aria-label="Save polygon">Save</Button>
        {isDrawing && (
          <Button type="button" onClick={onCancel} aria-describedby={instructionsId}>Cancel</Button>
        )}
      </Stack>
      <Typography id={instructionsId} variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        {isDrawing
          ? 'Click the first point to finish, or use Cancel or escape'
          : 'Click Add in order to start draw a Polygon on the Map'}
      </Typography>
      <Typography role="status" variant="body2" color="text.secondary">
        {deleteMessage}
      </Typography>
    </Box>
  );
}

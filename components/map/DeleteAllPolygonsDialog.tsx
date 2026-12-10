import { Box, Button, Stack, Typography } from '@mui/material';
import { useId } from 'react';
import type { Ref } from 'react';

interface DeleteAllPolygonsDialogProps {
  dialogRef: Ref<HTMLDialogElement>;
  onConfirm: () => void;
}

export function DeleteAllPolygonsDialog({ dialogRef, onConfirm }: DeleteAllPolygonsDialogProps) {
  const titleId = useId();
  const descriptionId = useId();

  return (
    <Box
      component="dialog"
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onClose={(event) => {
        const dialog = event.currentTarget;
        const confirmed = dialog.returnValue === 'delete';
        dialog.returnValue = '';
        if (confirmed) {
          onConfirm();
        }
      }}
      sx={{
        border: 0,
        borderRadius: 2,
        p: 3,
        maxWidth: 'min(400px, calc(100% - 32px))',
        boxShadow: 24,
        '&:modal': { overscrollBehavior: 'contain' },
        '&::backdrop': { backgroundColor: 'rgba(0, 0, 0, 0.5)', overflow: 'hidden', overscrollBehavior: 'contain' },
      }}
    >
      <Typography id={titleId} component="h1" variant="h6">
        No polygon selected for deletion. Delete All?
      </Typography>
      <Typography id={descriptionId} sx={{ mt: 1 }}>
        Draft polygons will be removed. Server polygons cannot be deleted until server deletion is available.
      </Typography>
      <Box component="form" method="dialog" sx={{ mt: 2 }}>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          <Button type="submit" value="cancel" autoFocus>Cancel</Button>
          <Button type="submit" value="delete">OK</Button>
        </Stack>
      </Box>
    </Box>
  );
}

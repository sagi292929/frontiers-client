import { Box, Button, Typography } from '@mui/material';
import { API_BASE_URL } from '../src/config/api';

interface NoConnectionPageProps {
  onRetry: () => void;
}

export function NoConnectionPage({ onRetry }: NoConnectionPageProps) {
  return (
    <Box
      component="main"
      sx={{ display: 'grid', minHeight: '100vh', placeItems: 'center', p: 3, textAlign: 'center' }}
    >
      <Box role="alert">
        <Typography component="h1" variant="h4" sx={{ mb: 1 }}>
          No connection to the server
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Could not reach {API_BASE_URL}. Check that the server is running and try again.
        </Typography>
        <Button type="button" variant="contained" onClick={onRetry}>Retry</Button>
      </Box>
    </Box>
  );
}

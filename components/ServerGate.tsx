import { Box, CircularProgress, Typography } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { waitForServer } from '../src/api/serverConnection';
import { NoConnectionPage } from './NoConnectionPage';

type ConnectionStatus = 'connecting' | 'connected' | 'failed';

export function ServerGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('connecting');
    void waitForServer({ signal: controller.signal }).then((connected) => {
      if (!controller.signal.aborted) {
        setStatus(connected ? 'connected' : 'failed');
      }
    });
    return () => controller.abort();
  }, [attempt]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  if (status === 'failed') {
    return <NoConnectionPage onRetry={retry} />;
  }
  if (status === 'connecting') {
    return (
      <Box
        role="status"
        sx={{ display: 'grid', minHeight: '100vh', placeItems: 'center', justifyItems: 'center', gap: 2, alignContent: 'center' }}
      >
        <CircularProgress />
        <Typography color="text.secondary">Connecting to the server…</Typography>
      </Box>
    );
  }
  return <>{children}</>;
}

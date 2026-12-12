import { Box, Button, Paper, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useId } from 'react';
import { markerSymbols } from './markerSymbols';
import type { MarkerSymbol } from './markerSymbols';

interface MarkerIconSelectorProps {
  onSelect: (symbol: MarkerSymbol) => void;
  onCancel: () => void;
}

export function MarkerIconSelector({ onSelect, onCancel }: MarkerIconSelectorProps) {
  const labelId = useId();

  return (
    <Paper elevation={2} sx={{ mt: 2, p: 2, minWidth: 0, bgcolor: '#fff', backgroundImage: 'none', color: '#111', colorScheme: 'light' }}>
      <Typography id={labelId} component="h4" variant="subtitle2" sx={{ mb: 1 }}>
        Choose a marker symbol
      </Typography>
      {markerSymbols.length > 0 ? (
        <Box role="region" aria-label="Scrollable marker symbols" tabIndex={0} sx={{ overflowX: 'auto', maxWidth: '100%' }}>
          <ToggleButtonGroup
            exclusive
            value={null}
            aria-labelledby={labelId}
            onChange={(_, id: string | null) => {
              const symbol = markerSymbols.find((item) => item.id === id);
              if (symbol) {
                onSelect(symbol);
              }
            }}
            sx={{ display: 'flex', width: 'max-content', gap: 1, pb: 1 }}
          >
            {markerSymbols.map((symbol) => (
              <ToggleButton key={symbol.id} value={symbol.id} sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, flex: '0 0 90px', color: '#111', borderColor: '#777' }}>
                <Box component="img" src={symbol.url} alt="" sx={{ width: 40, height: 40, objectFit: 'contain' }} />
                <Typography component="span" variant="caption" sx={{ textTransform: 'none', overflowWrap: 'anywhere' }}>
                  {symbol.label}
                </Typography>
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      ) : (
        <Typography variant="body2">No marker symbols are available.</Typography>
      )}
      <Button type="button" onClick={onCancel} sx={{ mt: 1, color: '#174ea6', borderColor: '#174ea6' }}>Cancel</Button>
    </Paper>
  );
}

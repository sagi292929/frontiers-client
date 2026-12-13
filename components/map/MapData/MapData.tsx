import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { latLng } from 'leaflet';
import type { MapObject } from '../Marker/types';
import { getMarkerSymbol, STANDARD_SYMBOL_FILE_ID } from '../Marker/markerSymbols';

interface MapDataProps {
  objects: MapObject[];
}

export function MapData({ objects }: MapDataProps) {
  return (
    <Box component="section">
      <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
        Map Data
      </Typography>
      {objects.length === 0 ? (
        <Typography color="text.secondary">No Data</Typography>
      ) : (
        <TableContainer role="region" aria-label="Scrollable map objects" tabIndex={0} sx={{ maxHeight: 320 }}>
          <Table
            size="small"
            stickyHeader
            aria-label="Map object data"
            sx={{ '& .MuiTableCell-root': { px: 0.5 } }}
          >
            <TableHead>
              <TableRow>
                <TableCell scope="col">Object</TableCell>
                <TableCell scope="col" align="right">Lat</TableCell>
                <TableCell scope="col" align="right">Lon</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {objects.map((object) => {
                const position = latLng(object.position);
                return (
                  <TableRow key={object.id}>
                    <TableCell component="th" scope="row" sx={{ overflowWrap: 'anywhere' }}>
                      {object.title ?? getMarkerSymbol(object.file_id ?? STANDARD_SYMBOL_FILE_ID).label}
                    </TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{position.lat.toFixed(5)}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>{position.lng.toFixed(5)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

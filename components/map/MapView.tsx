import { Box, Card } from '@mui/material';
import type { LatLngExpression } from 'leaflet';
import { useState } from 'react';
import { MapContainer } from './MapContainer';
import { MapTools } from './MapTools';

export interface MapZone {
  id: string;
  positions: LatLngExpression[];
  color?: string;
}

export interface MapObject {
  id: string;
  position: LatLngExpression;
  type?: 'standard' | 'jeep';
  title?: string;
}

export interface MapViewProps {
  center: LatLngExpression;
  zoom?: number;
  zones?: MapZone[];
  objects?: MapObject[];
  selectedZoneId?: string;
  onZoneSelect?: (id: string) => void;
  onObjectClick?: (id: string) => void;
}

export function MapView({
  center,
  zoom = 13,
  zones = [],
  objects = [],
  selectedZoneId,
  onZoneSelect,
  onObjectClick,
}: MapViewProps) {
  const [polygonDrawRequest, setPolygonDrawRequest] = useState(0);
  const [polygonCancelRequest, setPolygonCancelRequest] = useState(0);
  const [isDrawingPolygon, setIsDrawingPolygon] = useState(false);

  return (
    <Box
      component="main"
      sx={{
        boxSizing: 'border-box',
        display: 'grid',
        minHeight: '100vh',
        placeItems: 'center',
        p: { xs: 2, sm: 3, md: 4 },
      }}
    >
      <Card
        component="section"
        aria-label="Interactive map"
        sx={{
          width: '100%',
          maxWidth: 1440,
          p: { xs: 1.5, sm: 2 },
          border: '1px solid',
          borderColor: 'rgba(255, 255, 255, 0.12)',
          borderRadius: 3,
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
        }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 280px' },
            gap: 2,
          }}
        >
          <MapContainer
            center={center}
            zoom={zoom}
            zones={zones}
            objects={objects}
            selectedZoneId={selectedZoneId}
            onZoneSelect={onZoneSelect}
            onObjectClick={onObjectClick}
            polygonDrawRequest={polygonDrawRequest}
            polygonCancelRequest={polygonCancelRequest}
            onPolygonDrawingChange={setIsDrawingPolygon}
          />
          <MapTools
            objects={objects}
            onAddPolygon={() => setPolygonDrawRequest((request) => request + 1)}
            onCancelPolygon={() => setPolygonCancelRequest((request) => request + 1)}
            isDrawingPolygon={isDrawingPolygon}
          />
        </Box>
      </Card>
    </Box>
  );
}

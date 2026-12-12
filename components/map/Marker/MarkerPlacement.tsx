import type { LatLngExpression } from 'leaflet';
import { useEffect } from 'react';
import { useMapEvents } from 'react-leaflet';
import './MarkerPlacement.css';

interface MarkerPlacementProps {
  active: boolean;
  onPlaced: (position: LatLngExpression) => void;
  onCancel: () => void;
}

export function MarkerPlacement({ active, onPlaced, onCancel }: MarkerPlacementProps) {
  const map = useMapEvents({
    click: (event) => {
      if (active) {
        onPlaced([event.latlng.lat, event.latlng.lng]);
      }
    },
  });

  useEffect(() => {
    if (!active) {
      return;
    }
    const container = map.getContainer();
    const previousCursor = container.style.cursor;
    container.classList.add('placing-marker');
    container.style.cursor = 'crosshair';
    container.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      } else if (event.key === 'Enter' && event.target === container) {
        event.preventDefault();
        const center = map.getCenter();
        onPlaced([center.lat, center.lng]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      container.style.cursor = previousCursor;
      container.classList.remove('placing-marker');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, map, onCancel, onPlaced]);

  return null;
}

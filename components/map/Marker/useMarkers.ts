import type { LatLngExpression } from 'leaflet';
import { useCallback, useRef, useState } from 'react';
import type { MapObject } from './types';
import { STANDARD_SYMBOL_FILE_ID } from './markerSymbols';

interface UseMarkersOptions {
  objects: MapObject[];
  isDrawingPolygon: boolean;
  onObjectClick?: (id: string) => void;
}

export function useMarkers({ objects, isDrawingPolygon, onObjectClick }: UseMarkersOptions) {
  const [draftObjects, setDraftObjects] = useState<MapObject[]>([]);
  const [isPlacingMarker, setIsPlacingMarker] = useState(false);
  const [isSelectingMarker, setIsSelectingMarker] = useState(false);
  const [selectedMarkerFileId, setSelectedMarkerFileId] = useState<number | null>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [hiddenObjectIds, setHiddenObjectIds] = useState<Set<string>>(() => new Set());
  const markerDeleteDialog = useRef<HTMLDialogElement>(null);
  const allObjects = [
    ...objects.filter((object) => !hiddenObjectIds.has(object.id))
      .map((object) => object.file_id === undefined
        ? { ...object, file_id: STANDARD_SYMBOL_FILE_ID, isStandard: true }
        : object),
    ...draftObjects,
  ];
  const selectedMarker = allObjects.find((object) => object.id === selectedMarkerId);

  const handleMarkerCreated = useCallback((position: LatLngExpression) => {
    if (selectedMarkerFileId === null) {
      console.error('Unable to place marker: no symbol is selected.');
      return;
    }
    const id = Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
      part.toString(16).padStart(8, '0'),
    ).join('');
    setDraftObjects((current) => [...current, {
      id,
      position,
      file_id: selectedMarkerFileId,
      isStandard: selectedMarkerFileId === STANDARD_SYMBOL_FILE_ID,
    }]);
    setIsPlacingMarker(false);
    setSelectedMarkerFileId(null);
  }, [selectedMarkerFileId]);
  const handleCancelMarker = useCallback(() => {
    setIsSelectingMarker(false);
    setIsPlacingMarker(false);
    setSelectedMarkerFileId(null);
  }, []);
  const handleSelectSymbol = useCallback((fileId: number) => {
    setSelectedMarkerFileId(fileId);
    setIsSelectingMarker(false);
    setIsPlacingMarker(true);
  }, []);
  const handleMarkerSelect = useCallback((id: string) => {
    if (isDrawingPolygon) {
      return;
    }
    setSelectedMarkerId(id);
    onObjectClick?.(id);
  }, [isDrawingPolygon, onObjectClick]);
  const removeMarkers = (ids: Set<string>) => {
    setHiddenObjectIds((current) => new Set([...current, ...objects.filter((object) => ids.has(object.id)).map((object) => object.id)]));
    setDraftObjects((current) => current.filter((object) => !ids.has(object.id)));
    setSelectedMarkerId(null);
  };
  const handleDeleteMarker = () => {
    if (selectedMarker) {
      removeMarkers(new Set([selectedMarker.id]));
    } else {
      markerDeleteDialog.current?.showModal();
    }
  };

  return {
    allObjects,
    isPlacingMarker,
    isSelectingMarker,
    selectedMarkerId: selectedMarker?.id ?? null,
    markerDeleteDialog,
    handleMarkerCreated,
    handleCancelMarker,
    handleSelectSymbol,
    handleMarkerSelect,
    handleDeleteMarker,
    handleAddMarker: () => setIsSelectingMarker(true),
    handleMarkerDeselect: () => setSelectedMarkerId(null),
    handleDeleteAllMarkers: () => removeMarkers(new Set(allObjects.map((object) => object.id))),
  };
}

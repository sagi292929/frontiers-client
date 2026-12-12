import type { LatLngExpression } from 'leaflet';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ManagedObject, MapObject } from './types';
import { deleteMarkers, getMarkers, saveMarkers } from './markersApi';
import { STANDARD_SYMBOL_FILE_ID } from './markerSymbols';

interface UseMarkersOptions {
  objects: MapObject[];
  isDrawingPolygon: boolean;
  onObjectClick?: (id: string) => void;
}

export function useMarkers({ objects, isDrawingPolygon, onObjectClick }: UseMarkersOptions) {
  const [draftObjects, setDraftObjects] = useState<ManagedObject[]>([]);
  const [isPlacingMarker, setIsPlacingMarker] = useState(false);
  const [isSelectingMarker, setIsSelectingMarker] = useState(false);
  const [selectedMarkerFileId, setSelectedMarkerFileId] = useState<number | null>(null);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [hiddenObjectIds, setHiddenObjectIds] = useState<Set<string>>(() => new Set());
  const [fetchedObjects, setFetchedObjects] = useState<MapObject[]>([]);
  const [isSavingMarkers, setIsSavingMarkers] = useState(false);
  const [isDeletingMarkers, setIsDeletingMarkers] = useState(false);
  const [markerSaveMessage, setMarkerSaveMessage] = useState('');
  const savingRef = useRef(false);
  const deletingRef = useRef(false);
  const markerDeleteDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let cancelled = false;
    getMarkers()
      .then((loaded) => {
        if (!cancelled) {
          setFetchedObjects((current) => [
            ...current,
            ...loaded.filter((marker) => !current.some((saved) => saved.id === marker.id)),
          ]);
        }
      })
      .catch((error) => {
        console.error('Unable to load markers.', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const incomingObjects = [
    ...objects,
    ...fetchedObjects.filter((fetched) => !objects.some((object) => object.id === fetched.id)),
  ];
  const allObjects: ManagedObject[] = [
    ...incomingObjects.filter((object) => !hiddenObjectIds.has(object.id))
      .map((object): ManagedObject => ({
        ...object,
        ...(object.file_id === undefined ? { file_id: STANDARD_SYMBOL_FILE_ID, isStandard: true } : {}),
        source: 'server',
      })),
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
      source: 'draft',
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
  const removeMarkers = async (markers: ManagedObject[]) => {
    if (savingRef.current || deletingRef.current || markers.length === 0) {
      return;
    }
    const serverMarkers = markers.filter((marker) => marker.source === 'server');
    const serverIds = new Set(serverMarkers.map((marker) => marker.id));
    const draftIds = new Set(markers.filter((marker) => marker.source === 'draft').map((marker) => marker.id));
    const deletedIds = new Set([...serverIds, ...draftIds]);
    deletingRef.current = true;
    setIsDeletingMarkers(true);
    setMarkerSaveMessage('');
    try {
      if (serverMarkers.length > 0) {
        await deleteMarkers(serverMarkers);
      }
      setHiddenObjectIds((current) => new Set([...current, ...serverIds]));
      setFetchedObjects((current) => current.filter((object) => !serverIds.has(object.id)));
      setDraftObjects((current) => current.filter((object) => !draftIds.has(object.id)));
      setSelectedMarkerId((current) => current && deletedIds.has(current) ? null : current);
      if (serverMarkers.length > 0) {
        setMarkerSaveMessage('Markers deleted successfully.');
      }
    } catch (error) {
      console.error('Unable to delete server markers.', error);
      setMarkerSaveMessage('Unable to delete markers. Please try again.');
    } finally {
      deletingRef.current = false;
      setIsDeletingMarkers(false);
    }
  };
  const handleDeleteMarker = () => {
    if (savingRef.current || deletingRef.current) {
      return;
    }
    setMarkerSaveMessage('');
    if (selectedMarker) {
      void removeMarkers([selectedMarker]);
    } else {
      markerDeleteDialog.current?.showModal();
    }
  };
  const handleSaveMarkers = async () => {
    const drafts = allObjects.filter((marker) => marker.source === 'draft');
    if (savingRef.current || deletingRef.current || drafts.length === 0) {
      return;
    }
    savingRef.current = true;
    setIsSavingMarkers(true);
    setMarkerSaveMessage('');
    try {
      await saveMarkers(drafts);
      const savedIds = new Set(drafts.map((marker) => marker.id));
      setDraftObjects((current) => current.filter((marker) => !savedIds.has(marker.id)));
      setFetchedObjects((current) => [
        ...current.filter((marker) => !savedIds.has(marker.id)),
        ...drafts.map(({ source, ...marker }) => marker),
      ]);
      setSelectedMarkerId((current) => current && savedIds.has(current) ? null : current);
      setMarkerSaveMessage('Markers saved successfully.');
    } catch (error) {
      console.error('Unable to save markers.', error);
      setMarkerSaveMessage('Unable to save markers. Please try again.');
    } finally {
      savingRef.current = false;
      setIsSavingMarkers(false);
    }
  };

  return {
    allObjects,
    hasDraftMarkers: allObjects.some((marker) => marker.source === 'draft'),
    isSavingMarkers,
    isDeletingMarkers,
    markerSaveMessage,
    isPlacingMarker,
    isSelectingMarker,
    selectedMarkerId: selectedMarker?.id ?? null,
    markerDeleteDialog,
    handleMarkerCreated,
    handleCancelMarker,
    handleSelectSymbol,
    handleMarkerSelect,
    handleDeleteMarker,
    handleSaveMarkers,
    handleAddMarker: () => setIsSelectingMarker(true),
    handleMarkerDeselect: () => setSelectedMarkerId(null),
    handleDeleteAllMarkers: () => { void removeMarkers(allObjects); },
  };
}

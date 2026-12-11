import type { LatLngExpression } from 'leaflet';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ManagedZone, MapZone } from './types';
import { deleteZones, getZones, saveZones } from './zonesApi';

interface UsePolygonsOptions {
  zones: MapZone[];
  selectedZoneIds?: string[];
  onZoneSelect?: (id: string, additive: boolean) => void;
  onZoneDeselect?: () => void;
  onServerZonesDeleted?: (zoneIds: string[]) => void;
}

const NO_SELECTION: string[] = [];

export function usePolygons({ zones, selectedZoneIds, onZoneSelect, onZoneDeselect, onServerZonesDeleted }: UsePolygonsOptions) {
  const [polygonDrawRequest, setPolygonDrawRequest] = useState(0);
  const [polygonCancelRequest, setPolygonCancelRequest] = useState(0);
  const [isDrawingPolygon, setIsDrawingPolygon] = useState(false);
  const [localSelectedZoneIds, setLocalSelectedZoneIds] = useState<string[]>(NO_SELECTION);
  const [polygonDeleteMessage, setPolygonDeleteMessage] = useState('');
  const [isDeletingPolygons, setIsDeletingPolygons] = useState(false);
  const deleteDialog = useRef<HTMLDialogElement>(null);
  const deletingRef = useRef(false);
  const savingRef = useRef(false);
  const [isSavingPolygons, setIsSavingPolygons] = useState(false);
  // Keep deleted server zones hidden until the parent acknowledges their removal.
  const deletedServerIds = useRef(new Set<string>());
  const activeSelectedZoneIds = selectedZoneIds === undefined ? localSelectedZoneIds : selectedZoneIds;
  const activeSelectionRef = useRef(activeSelectedZoneIds);
  activeSelectionRef.current = activeSelectedZoneIds;
  const [managedZones, setManagedZones] = useState<ManagedZone[]>(() =>
    zones.map((zone) => ({ ...zone, source: 'server' })),
  );

  const [fetchedZones, setFetchedZones] = useState<MapZone[]>([]);

  useEffect(() => {
    let cancelled = false;
    getZones()
      .then((loaded) => {
        if (!cancelled) {
          setFetchedZones(loaded);
        }
      })
      .catch((error) => {
        console.error('Unable to load polygons.', error);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const incomingZones = [
      ...zones,
      ...fetchedZones.filter((fetched) => !zones.some((zone) => zone.id === fetched.id)),
    ];
    const incomingIds = new Set(incomingZones.map((zone) => zone.id));
    for (const id of deletedServerIds.current) {
      if (!incomingIds.has(id)) {
        deletedServerIds.current.delete(id);
      }
    }
    setManagedZones((current) => [
      ...incomingZones.filter((zone) => !deletedServerIds.current.has(zone.id))
        .map((zone): ManagedZone => ({ ...zone, source: 'server' })),
      ...current.filter((zone) => zone.source === 'draft'),
    ]);
  }, [zones, fetchedZones]);

  const handlePolygonCreated = useCallback((positions: LatLngExpression[]) => {
    const id = `draft-${Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) =>
      part.toString(16).padStart(8, '0'),
    ).join('')}`;
    setManagedZones((current) => [...current, { id, positions, source: 'draft' }]);
  }, []);

  const handleZoneSelect = useCallback((id: string, additive: boolean) => {
    if (selectedZoneIds === undefined) {
      const current = activeSelectionRef.current;
      const next = !additive
        ? [id]
        : current.includes(id) ? current.filter((selectedId) => selectedId !== id) : [...current, id];
      activeSelectionRef.current = next;
      setLocalSelectedZoneIds(next);
    }
    onZoneSelect?.(id, additive);
  }, [onZoneSelect, selectedZoneIds]);

  const handleZoneDeselect = useCallback(() => {
    if (selectedZoneIds === undefined) {
      activeSelectionRef.current = NO_SELECTION;
      setLocalSelectedZoneIds(NO_SELECTION);
    }
    onZoneDeselect?.();
  }, [onZoneDeselect, selectedZoneIds]);
  const deselectRef = useRef(handleZoneDeselect);
  deselectRef.current = handleZoneDeselect;
  const removeFromSelection = (ids: Set<string>) => {
    const current = activeSelectionRef.current;
    if (!current.some((id) => ids.has(id))) {
      return;
    }
    if (selectedZoneIds === undefined) {
      const next = current.filter((id) => !ids.has(id));
      activeSelectionRef.current = next;
      setLocalSelectedZoneIds(next);
    } else {
      deselectRef.current();
    }
  };
  const onServerZonesDeletedRef = useRef(onServerZonesDeleted);
  onServerZonesDeletedRef.current = onServerZonesDeleted;

  const handleDeleteZones = async (zonesToDelete: ManagedZone[]) => {
    if (deletingRef.current) {
      return;
    }
    const draftIds = new Set(zonesToDelete.filter((zone) => zone.source === 'draft').map((zone) => zone.id));
    const serverZones = zonesToDelete.filter((zone) => zone.source === 'server');
    const serverIds = new Set(serverZones.map((zone) => zone.id));

    deletingRef.current = true;
    setIsDeletingPolygons(true);
    setPolygonDeleteMessage('');
    try {
      if (serverZones.length > 0) {
        await deleteZones(serverZones);
      }
    } catch (error) {
      console.error('Unable to delete server polygons.', error);
      setPolygonDeleteMessage('Unable to delete polygons. Please try again.');
      deletingRef.current = false;
      setIsDeletingPolygons(false);
      return;
    }

    for (const id of serverIds) {
      deletedServerIds.current.add(id);
    }
    setFetchedZones((current) => current.filter((zone) => !serverIds.has(zone.id)));
    setManagedZones((current) => current.filter((zone) =>
      zone.source === 'draft' ? !draftIds.has(zone.id) : !serverIds.has(zone.id),
    ));
    deletingRef.current = false;
    setIsDeletingPolygons(false);
    removeFromSelection(new Set([...draftIds, ...serverIds]));
    if (serverIds.size > 0) {
      setPolygonDeleteMessage('Server deletion is simulated; changes are not persisted.');
      onServerZonesDeletedRef.current?.([...serverIds]);
    }
  };

  const handleSavePolygons = async () => {
    const drafts = managedZones.filter((zone) => zone.source === 'draft');
    if (savingRef.current || deletingRef.current || drafts.length === 0) {
      return;
    }
    savingRef.current = true;
    setIsSavingPolygons(true);
    setPolygonDeleteMessage('');
    try {
      await saveZones(drafts);
    } catch (error) {
      console.error('Unable to save polygons.', error);
      setPolygonDeleteMessage('Unable to save polygons. Please try again.');
      return;
    } finally {
      savingRef.current = false;
      setIsSavingPolygons(false);
    }

    const draftIds = new Set(drafts.map((zone) => zone.id));
    const saved = drafts.map(({ id, positions, color }): MapZone => ({ id, positions, color }));
    setManagedZones((current) => current.filter((zone) => !draftIds.has(zone.id)));
    setFetchedZones((current) => [...current, ...saved]);
    removeFromSelection(draftIds);
    setPolygonDeleteMessage('Save is simulated; changes are not persisted.');
  };

  const handleDeletePolygon = () => {
    if (deletingRef.current) {
      return;
    }
    setPolygonDeleteMessage('');
    if (activeSelectedZoneIds.length === 0) {
      deleteDialog.current?.showModal();
      return;
    }

    const selectedIds = new Set(activeSelectedZoneIds);
    const selected = managedZones.filter((zone) => selectedIds.has(zone.id));
    if (selected.length > 0) {
      void handleDeleteZones(selected);
    } else {
      setPolygonDeleteMessage('The selected polygons are no longer on the map.');
    }
  };

  return {
    managedZones,
    activeSelectedZoneIds,
    polygonDrawRequest,
    polygonCancelRequest,
    isDrawingPolygon,
    isDeletingPolygons,
    isSavingPolygons,
    hasDraftZones: managedZones.some((zone) => zone.source === 'draft'),
    polygonDeleteMessage,
    deleteDialog,
    handleSavePolygons,
    setIsDrawingPolygon,
    handlePolygonCreated,
    handleZoneSelect,
    handleZoneDeselect,
    handleDeletePolygon,
    handleDeleteAllPolygons: () => { void handleDeleteZones(managedZones); },
    handleAddPolygon: () => setPolygonDrawRequest((request) => request + 1),
    handleCancelPolygon: () => setPolygonCancelRequest((request) => request + 1),
  };
}

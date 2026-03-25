import { useCallback, useEffect, useState } from 'react';
import { AppState, IndustryKey, Item, Owner, Priority, Status } from '../types';
import { getDefaultOwners, getDefaultStatuses, getSampleItems } from '../utils/industryTemplates';
import { loadState, saveState } from '../services/storage';

function uid(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function buildDefaultState(industry: IndustryKey): AppState {
  return {
    industry,
    statuses: getDefaultStatuses(industry),
    owners: getDefaultOwners(industry),
    items: getSampleItems(industry),
  };
}

export function useItems() {
  const [state, setState] = useState<AppState>(() => {
    const saved = loadState();
    return saved ?? buildDefaultState('marketing');
  });

  // Persist on every change
  useEffect(() => {
    saveState(state);
  }, [state]);

  // ── Industry switch ──────────────────────────────────────────────────────

  const switchIndustry = useCallback((industry: IndustryKey) => {
    setState(buildDefaultState(industry));
  }, []);

  // ── Item CRUD ────────────────────────────────────────────────────────────

  const addItem = useCallback(
    (partial: Omit<Item, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory'>) => {
      const now = new Date().toISOString();
      const newItem: Item = {
        ...partial,
        id: uid(),
        createdAt: now,
        updatedAt: now,
        statusHistory: [{ statusId: partial.statusId, changedAt: now }],
      };
      setState(prev => ({ ...prev, items: [...prev.items, newItem] }));
    },
    []
  );

  const updateItem = useCallback(
    (id: string, changes: Partial<Omit<Item, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      setState(prev => ({
        ...prev,
        items: prev.items.map(item => {
          if (item.id !== id) return item;
          const updated: Item = { ...item, ...changes, updatedAt: now };
          // Track status changes in history
          if (changes.statusId && changes.statusId !== item.statusId) {
            updated.statusHistory = [
              ...item.statusHistory,
              { statusId: changes.statusId, changedAt: now },
            ];
          }
          return updated;
        }),
      }));
    },
    []
  );

  const deleteItem = useCallback((id: string) => {
    setState(prev => ({ ...prev, items: prev.items.filter(i => i.id !== id) }));
  }, []);

  const moveItemStatus = useCallback(
    (itemId: string, direction: 'forward' | 'back') => {
      setState(prev => {
        const item = prev.items.find(i => i.id === itemId);
        if (!item) return prev;
        const sorted = [...prev.statuses].sort((a, b) => a.order - b.order);
        const currentIdx = sorted.findIndex(s => s.id === item.statusId);
        const nextIdx = direction === 'forward' ? currentIdx + 1 : currentIdx - 1;
        if (nextIdx < 0 || nextIdx >= sorted.length) return prev;
        const newStatusId = sorted[nextIdx].id;
        const now = new Date().toISOString();
        return {
          ...prev,
          items: prev.items.map(i =>
            i.id === itemId
              ? {
                  ...i,
                  statusId: newStatusId,
                  updatedAt: now,
                  statusHistory: [...i.statusHistory, { statusId: newStatusId, changedAt: now }],
                }
              : i
          ),
        };
      });
    },
    []
  );

  // ── Owner CRUD ───────────────────────────────────────────────────────────

  const AVATAR_COLORS = ['#6366f1', '#0891b2', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777'];

  const addOwner = useCallback((name: string) => {
    const initials = name
      .split(' ')
      .map(p => p[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
    const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const newOwner: Owner = { id: uid(), name, initials, color };
    setState(prev => ({ ...prev, owners: [...prev.owners, newOwner] }));
  }, []);

  const deleteOwner = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      owners: prev.owners.filter(o => o.id !== id),
      // unassign items owned by this owner
      items: prev.items.map(i => (i.ownerId === id ? { ...i, ownerId: '' } : i)),
    }));
  }, []);

  // ── Status management ────────────────────────────────────────────────────

  const addStatus = useCallback((label: string, color: string, expectedDays: number) => {
    setState(prev => {
      const maxOrder = prev.statuses.reduce((m, s) => Math.max(m, s.order), -1);
      const newStatus: Status = {
        id: uid(),
        label,
        color,
        order: maxOrder + 1,
        expectedDays,
        terminal: false,
      };
      return { ...prev, statuses: [...prev.statuses, newStatus] };
    });
  }, []);

  const updateItemPriority = useCallback((id: string, priority: Priority) => {
    updateItem(id, { priority });
  }, [updateItem]);

  // ── Derived helpers ───────────────────────────────────────────────────────

  const getItemsByStatus = useCallback(
    (statusId: string) => state.items.filter(i => i.statusId === statusId),
    [state.items]
  );

  const getOwnerById = useCallback(
    (id: string) => state.owners.find(o => o.id === id),
    [state.owners]
  );

  const getStatusById = useCallback(
    (id: string) => state.statuses.find(s => s.id === id),
    [state.statuses]
  );

  const sortedStatuses = [...state.statuses].sort((a, b) => a.order - b.order);

  return {
    // State
    industry: state.industry,
    items: state.items,
    owners: state.owners,
    statuses: sortedStatuses,
    // Actions
    switchIndustry,
    addItem,
    updateItem,
    deleteItem,
    moveItemStatus,
    addOwner,
    deleteOwner,
    addStatus,
    updateItemPriority,
    // Helpers
    getItemsByStatus,
    getOwnerById,
    getStatusById,
  };
}

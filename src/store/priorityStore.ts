import { create } from 'zustand';
import type { Priority, SLAPriorityLevel } from '@/types';
import { defaultPriorities } from '@/data/priorities';

interface PriorityState {
  priorities: Priority[];
  updatePriority: (id: string, updates: Partial<Priority>) => void;
  resetToDefaults: () => void;
  getPriorityByLevel: (level: SLAPriorityLevel) => Priority | undefined;
}

export const usePriorityStore = create<PriorityState>((set, get) => ({
  priorities: defaultPriorities,

  updatePriority: (id, updates) =>
    set((state) => ({
      priorities: state.priorities.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),

  resetToDefaults: () => set({ priorities: defaultPriorities }),

  getPriorityByLevel: (level) =>
    get().priorities.find((p) => p.level === level),
}));

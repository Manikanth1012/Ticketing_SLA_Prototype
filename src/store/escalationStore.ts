import { create } from 'zustand';
import type { EscalationRule, AlertConfig, OrgNode, SLAPriorityLevel } from '@/types';
import { defaultEscalationRules, defaultAlertConfigs } from '@/data/escalations';
import { orgHierarchy, flattenOrg } from '@/data/orgHierarchy';
import { generateId } from '@/lib/utils';

interface EscalationState {
  orgHierarchy: OrgNode[];
  escalationRules: EscalationRule[];
  alertConfigs: AlertConfig[];

  getRulesByPriority: (level: SLAPriorityLevel) => EscalationRule[];
  addRule: (rule: Omit<EscalationRule, 'id'>) => void;
  updateRule: (id: string, updates: Partial<EscalationRule>) => void;
  deleteRule: (id: string) => void;
  updateAlertConfig: (priorityLevel: SLAPriorityLevel, updates: Partial<AlertConfig>) => void;
  getOrgNodeById: (id: string) => OrgNode | undefined;
  flatOrgNodes: () => OrgNode[];
}

export const useEscalationStore = create<EscalationState>((set, get) => ({
  orgHierarchy,
  escalationRules: defaultEscalationRules,
  alertConfigs: defaultAlertConfigs,

  getRulesByPriority: (level) =>
    get().escalationRules.filter((r) => r.priorityLevel === level),

  addRule: (rule) =>
    set((state) => ({
      escalationRules: [
        ...state.escalationRules,
        { ...rule, id: `esc-${generateId()}` },
      ],
    })),

  updateRule: (id, updates) =>
    set((state) => ({
      escalationRules: state.escalationRules.map((r) =>
        r.id === id ? { ...r, ...updates } : r
      ),
    })),

  deleteRule: (id) =>
    set((state) => ({
      escalationRules: state.escalationRules.filter((r) => r.id !== id),
    })),

  updateAlertConfig: (priorityLevel, updates) =>
    set((state) => ({
      alertConfigs: state.alertConfigs.map((c) =>
        c.priorityLevel === priorityLevel ? { ...c, ...updates } : c
      ),
    })),

  getOrgNodeById: (id) => flattenOrg(get().orgHierarchy).find((n) => n.id === id),

  flatOrgNodes: () => flattenOrg(get().orgHierarchy),
}));

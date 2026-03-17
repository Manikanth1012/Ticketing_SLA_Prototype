import { create } from 'zustand';
import type { Alert, AlertType, SLAPriorityLevel } from '@/types';
import { generateId } from '@/lib/utils';
import { subMinutes, subHours } from 'date-fns';

const now = new Date();

const seedAlerts: Alert[] = [
  {
    id: 'alert-001',
    ticketId: 'TKT-002',
    ticketTitle: 'Payment gateway returning 500 errors intermittently',
    type: 'breach',
    message: 'CRITICAL SLA BREACHED — Payment gateway ticket has exceeded resolution deadline.',
    priority: 'critical',
    createdAt: subMinutes(now, 15),
    read: false,
    escalationLevel: 4,
    percentConsumed: 152,
  },
  {
    id: 'alert-002',
    ticketId: 'TKT-008',
    ticketTitle: 'Mobile app crashes on iOS 17.4',
    type: 'breach',
    message: 'MAJOR SLA BREACHED — Mobile crash ticket has exceeded resolution deadline.',
    priority: 'major',
    createdAt: subMinutes(now, 32),
    read: false,
    escalationLevel: 3,
    percentConsumed: 125,
  },
  {
    id: 'alert-003',
    ticketId: 'TKT-001',
    ticketTitle: 'Production database connection pool exhausted',
    type: 'escalation',
    message: 'CRITICAL ticket at 71% SLA consumed. Escalated to Engineering Manager.',
    priority: 'critical',
    createdAt: subMinutes(now, 5),
    read: false,
    escalationLevel: 2,
    percentConsumed: 71,
  },
  {
    id: 'alert-004',
    ticketId: 'TKT-003',
    ticketTitle: 'API rate limiting not working correctly',
    type: 'escalation',
    message: 'MAJOR ticket at 75% SLA. Escalated to management.',
    priority: 'major',
    createdAt: subMinutes(now, 25),
    read: true,
    escalationLevel: 2,
    percentConsumed: 75,
  },
  {
    id: 'alert-005',
    ticketId: 'TKT-009',
    ticketTitle: 'Billing discrepancy in monthly invoice',
    type: 'reminder',
    message: 'MEDIUM ticket has consumed 83% of SLA time.',
    priority: 'medium',
    createdAt: subHours(now, 1),
    read: true,
    percentConsumed: 83,
  },
  {
    id: 'alert-006',
    ticketId: 'TKT-013',
    ticketTitle: 'Audit log missing entries for admin actions',
    type: 'reminder',
    message: 'MAJOR ticket approaching SLA deadline — 88% consumed.',
    priority: 'major',
    createdAt: subHours(now, 2),
    read: true,
    percentConsumed: 88,
  },
];

interface AlertState {
  alerts: Alert[];
  clockMultiplier: number;
  triggeredThresholds: Record<string, number[]>;  // ticketId → triggered %s

  addAlert: (alert: Omit<Alert, 'id' | 'createdAt' | 'read'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  setClockMultiplier: (m: number) => void;
  getUnreadCount: () => number;
  registerTriggered: (ticketId: string, threshold: number) => void;
  hasTriggered: (ticketId: string, threshold: number) => boolean;
  triggerManualBreach: (ticketId: string, ticketTitle: string, priority: SLAPriorityLevel) => void;
  triggerManualReminder: (ticketId: string, ticketTitle: string, priority: SLAPriorityLevel) => void;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: seedAlerts,
  clockMultiplier: 1,
  triggeredThresholds: {},

  addAlert: (alert) =>
    set((state) => ({
      alerts: [
        {
          ...alert,
          id: `alert-${generateId()}`,
          createdAt: new Date(),
          read: false,
        },
        ...state.alerts,
      ],
    })),

  markRead: (id) =>
    set((state) => ({
      alerts: state.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
    })),

  markAllRead: () =>
    set((state) => ({
      alerts: state.alerts.map((a) => ({ ...a, read: true })),
    })),

  setClockMultiplier: (m) => set({ clockMultiplier: m }),

  getUnreadCount: () => get().alerts.filter((a) => !a.read).length,

  registerTriggered: (ticketId, threshold) =>
    set((state) => ({
      triggeredThresholds: {
        ...state.triggeredThresholds,
        [ticketId]: [...(state.triggeredThresholds[ticketId] ?? []), threshold],
      },
    })),

  hasTriggered: (ticketId, threshold) =>
    (get().triggeredThresholds[ticketId] ?? []).includes(threshold),

  triggerManualBreach: (ticketId, ticketTitle, priority) => {
    get().addAlert({
      ticketId,
      ticketTitle,
      type: 'breach' as AlertType,
      message: `SLA BREACHED — ${ticketTitle} has exceeded its resolution deadline.`,
      priority,
      escalationLevel: 3,
      percentConsumed: 100,
    });
  },

  triggerManualReminder: (ticketId, ticketTitle, priority) => {
    get().addAlert({
      ticketId,
      ticketTitle,
      type: 'reminder' as AlertType,
      message: `Reminder: ${ticketTitle} has consumed 75% of SLA time.`,
      priority,
      percentConsumed: 75,
    });
  },
}));

import { create } from 'zustand';
import type { Ticket, SLAPriorityLevel, TicketStatus, SLAStatus, DashboardStats } from '@/types';
import { mockTickets } from '@/data/tickets';

interface TicketFilters {
  search: string;
  priorities: SLAPriorityLevel[];
  statuses: TicketStatus[];
  slaStatuses: SLAStatus[];
}

interface TicketState {
  tickets: Ticket[];
  filters: TicketFilters;
  selectedTicketId: string | null;

  setFilter: <K extends keyof TicketFilters>(key: K, value: TicketFilters[K]) => void;
  resetFilters: () => void;
  setSelectedTicket: (id: string | null) => void;
  updateTicketSLAStatus: (id: string, slaStatus: SLAStatus) => void;
  getDashboardStats: () => DashboardStats;
  getFilteredTickets: () => Ticket[];
}

const defaultFilters: TicketFilters = {
  search: '',
  priorities: [],
  statuses: [],
  slaStatuses: [],
};

export const useTicketStore = create<TicketState>((set, get) => ({
  tickets: mockTickets,
  filters: defaultFilters,
  selectedTicketId: null,

  setFilter: (key, value) =>
    set((state) => ({ filters: { ...state.filters, [key]: value } })),

  resetFilters: () => set({ filters: defaultFilters }),

  setSelectedTicket: (id) => set({ selectedTicketId: id }),

  updateTicketSLAStatus: (id, slaStatus) =>
    set((state) => ({
      tickets: state.tickets.map((t) =>
        t.id === id ? { ...t, slaStatus } : t
      ),
    })),

  getDashboardStats: (): DashboardStats => {
    const { tickets } = get();
    const open = tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed');
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return {
      totalOpen: open.length,
      totalInProgress: open.filter((t) => t.status === 'in_progress').length,
      onTrack: open.filter((t) => t.slaStatus === 'on_track').length,
      atRisk: open.filter((t) => t.slaStatus === 'at_risk').length,
      breached: open.filter((t) => t.slaStatus === 'breached').length,
      resolvedToday: tickets.filter(
        (t) => t.resolvedAt && t.resolvedAt >= today
      ).length,
      avgResolutionHours: 4.2,
      slaComplianceRate: Math.round(
        ((open.filter((t) => t.slaStatus === 'on_track').length) / Math.max(open.length, 1)) * 100
      ),
    };
  },

  getFilteredTickets: () => {
    const { tickets, filters } = get();
    return tickets.filter((t) => {
      if (
        filters.search &&
        !t.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !t.id.toLowerCase().includes(filters.search.toLowerCase())
      ) return false;
      if (filters.priorities.length && !filters.priorities.includes(t.priority)) return false;
      if (filters.statuses.length && !filters.statuses.includes(t.status)) return false;
      if (filters.slaStatuses.length && !filters.slaStatuses.includes(t.slaStatus)) return false;
      return true;
    });
  },
}));

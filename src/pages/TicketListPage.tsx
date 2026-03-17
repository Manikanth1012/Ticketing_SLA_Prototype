import { useState, useMemo } from 'react';
import { useTicketStore } from '@/store/ticketStore';
import { usePriorityStore } from '@/store/priorityStore';
import { computeSLAInfo } from '@/lib/slaCalculations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { SLAStatusBadge } from '@/components/shared/SLAStatusBadge';
import { SLACountdown } from '@/components/shared/SLACountdown';
import { SLAProgressBar } from '@/components/shared/SLAProgressBar';
import { cn } from '@/lib/utils';
import { formatDistanceToNow, format } from 'date-fns';
import {
  Search,
  Filter,
  X,
  ChevronRight,
  Clock,
  User,
  Tag,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import type { Ticket, SLAPriorityLevel, SLAStatus, TicketStatus } from '@/types';

const PRIORITY_LEVELS: SLAPriorityLevel[] = ['low', 'medium', 'major', 'critical'];
const SLA_STATUSES: { value: SLAStatus; label: string }[] = [
  { value: 'on_track', label: 'On Track' },
  { value: 'at_risk', label: 'At Risk' },
  { value: 'breached', label: 'Breached' },
  { value: 'paused', label: 'Resolved' },
];
const TICKET_STATUSES: { value: TicketStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'pending', label: 'Pending' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

function TicketDetailPanel({ ticket, onClose }: { ticket: Ticket; onClose: () => void }) {
  const getPriorityByLevel = usePriorityStore((s) => s.getPriorityByLevel);
  const priority = getPriorityByLevel(ticket.priority);
  const slaInfo = priority ? computeSLAInfo(ticket, priority) : null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col border-l bg-background shadow-2xl animate-slide-in-right overflow-y-auto">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <p className="text-xs text-muted-foreground">{ticket.id}</p>
          <h2 className="mt-0.5 text-sm font-semibold leading-snug">{ticket.title}</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-5 p-5">
        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <PriorityBadge level={ticket.priority} size="md" />
          <SLAStatusBadge status={ticket.slaStatus} size="md" />
          <span className="inline-flex items-center rounded-full border bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
            {ticket.status.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
          </span>
        </div>

        {/* Description */}
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Description</p>
          <p className="text-sm text-foreground">{ticket.description}</p>
        </div>

        {/* SLA Progress */}
        {slaInfo && ticket.slaStatus !== 'paused' && (
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">SLA Status</p>
            <SLAProgressBar
              percent={slaInfo.percentConsumed}
              showLabel
              showThresholds
              height="md"
            />
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Time Remaining</p>
                <SLACountdown ticket={ticket} className="mt-0.5" />
              </div>
              <div>
                <p className="text-muted-foreground">Resolution Due</p>
                <p className="mt-0.5 font-medium">{format(slaInfo.resolutionDeadline, 'MMM d, HH:mm')}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Response Due</p>
                <p className="mt-0.5 font-medium">{format(slaInfo.responseDeadline, 'MMM d, HH:mm')}</p>
              </div>
              <div>
                <p className="text-muted-foreground">SLA Consumed</p>
                <p className={cn(
                  'mt-0.5 font-medium',
                  slaInfo.percentConsumed >= 100 ? 'text-red-600' :
                  slaInfo.percentConsumed >= 75 ? 'text-amber-600' : 'text-emerald-600'
                )}>
                  {slaInfo.percentConsumed}%
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Priority SLA limits */}
        {priority && (
          <div className="rounded-lg border p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {priority.label} Priority SLA Limits
            </p>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-muted-foreground">Response Time</p>
                <p className="font-medium">{priority.responseTimeHours}h</p>
              </div>
              <div>
                <p className="text-muted-foreground">Resolution Time</p>
                <p className="font-medium">{priority.resolutionTimeHours}h</p>
              </div>
              <div className="col-span-2">
                <p className="text-muted-foreground mb-1">Reminder Thresholds</p>
                <div className="flex gap-1.5">
                  {priority.reminderThresholds.map((t) => (
                    <span key={t} className="rounded bg-muted px-1.5 py-0.5 text-xs font-medium">
                      {t}%
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Meta */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Details</p>
          {[
            { icon: User, label: 'Assigned To', value: ticket.assignedTo },
            { icon: Tag, label: 'Team', value: ticket.assignedTeam },
            { icon: User, label: 'Reported By', value: ticket.reportedBy },
            { icon: Tag, label: 'Category', value: ticket.category },
            { icon: Calendar, label: 'Created', value: format(ticket.createdAt, 'MMM d, yyyy HH:mm') },
            { icon: Calendar, label: 'Updated', value: formatDistanceToNow(ticket.updatedAt, { addSuffix: true }) },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 text-sm">
              <Icon className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
              <span className="w-28 flex-shrink-0 text-xs text-muted-foreground">{label}</span>
              <span className="truncate text-xs font-medium">{value}</span>
            </div>
          ))}
        </div>

        {/* Tags */}
        {ticket.tags.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tags</p>
            <div className="flex flex-wrap gap-1.5">
              {ticket.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function TicketListPage() {
  const tickets = useTicketStore((s) => s.tickets);
  const [search, setSearch] = useState('');
  const [filterPriorities, setFilterPriorities] = useState<SLAPriorityLevel[]>([]);
  const [filterSlaStatuses, setFilterSlaStatuses] = useState<SLAStatus[]>([]);
  const [filterStatuses, setFilterStatuses] = useState<TicketStatus[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [sortBy, setSortBy] = useState<'createdAt' | 'priority' | 'slaStatus'>('createdAt');
  const getPriorityByLevel = usePriorityStore((s) => s.getPriorityByLevel);

  const priorityOrder: Record<SLAPriorityLevel, number> = { critical: 0, major: 1, medium: 2, low: 3 };
  const slaOrder: Record<string, number> = { breached: 0, at_risk: 1, on_track: 2, paused: 3 };

  const filtered = useMemo(() => {
    let result = [...tickets];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.id.toLowerCase().includes(q) || t.assignedTo.toLowerCase().includes(q)
      );
    }
    if (filterPriorities.length) result = result.filter((t) => filterPriorities.includes(t.priority));
    if (filterSlaStatuses.length) result = result.filter((t) => filterSlaStatuses.includes(t.slaStatus));
    if (filterStatuses.length) result = result.filter((t) => filterStatuses.includes(t.status));

    result.sort((a, b) => {
      if (sortBy === 'createdAt') return b.createdAt.getTime() - a.createdAt.getTime();
      if (sortBy === 'priority') return priorityOrder[a.priority] - priorityOrder[b.priority];
      if (sortBy === 'slaStatus') return slaOrder[a.slaStatus] - slaOrder[b.slaStatus];
      return 0;
    });
    return result;
  }, [tickets, search, filterPriorities, filterSlaStatuses, filterStatuses, sortBy]);

  const toggleFilter = <T,>(arr: T[], item: T, setArr: (v: T[]) => void) => {
    setArr(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);
  };

  const hasFilters = search || filterPriorities.length || filterSlaStatuses.length || filterStatuses.length;

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tickets, IDs, assignees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-8 text-sm"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Priority:</span>
              {PRIORITY_LEVELS.map((level) => (
                <button
                  key={level}
                  onClick={() => toggleFilter(filterPriorities, level, setFilterPriorities)}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors capitalize',
                    filterPriorities.includes(level)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:bg-muted'
                  )}
                >
                  {level}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">SLA:</span>
              {SLA_STATUSES.map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => toggleFilter(filterSlaStatuses, value, setFilterSlaStatuses)}
                  className={cn(
                    'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                    filterSlaStatuses.includes(value)
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border hover:bg-muted'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setFilterPriorities([]);
                  setFilterSlaStatuses([]);
                  setFilterStatuses([]);
                }}
                className="h-7 gap-1 text-xs text-muted-foreground"
              >
                <X className="h-3 w-3" /> Clear
              </Button>
            )}

            <div className="ml-auto flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Sort:</span>
              {[
                { value: 'createdAt', label: 'Newest' },
                { value: 'priority', label: 'Priority' },
                { value: 'slaStatus', label: 'SLA' },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setSortBy(value as typeof sortBy)}
                  className={cn(
                    'rounded border px-2 py-0.5 text-xs transition-colors',
                    sortBy === value
                      ? 'border-primary bg-primary/10 text-primary font-medium'
                      : 'border-border hover:bg-muted'
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-medium text-foreground">{filtered.length}</span> of {tickets.length} tickets
        </p>
      </div>

      {/* Ticket table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">ID</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Priority</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">SLA</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground w-36">Usage</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Time Left</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Assigned</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground">Created</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((ticket) => {
                  const priority = getPriorityByLevel(ticket.priority);
                  const slaInfo = priority ? computeSLAInfo(ticket, priority) : null;
                  const isSelected = selectedTicket?.id === ticket.id;
                  return (
                    <tr
                      key={ticket.id}
                      onClick={() => setSelectedTicket(isSelected ? null : ticket)}
                      className={cn(
                        'border-b last:border-0 cursor-pointer transition-colors',
                        isSelected ? 'bg-primary/5' : 'hover:bg-muted/20'
                      )}
                    >
                      <td className="px-4 py-3 text-xs font-mono text-muted-foreground">{ticket.id}</td>
                      <td className="px-4 py-3 max-w-[220px]">
                        <p className="truncate font-medium">{ticket.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{ticket.category}</p>
                      </td>
                      <td className="px-4 py-3"><PriorityBadge level={ticket.priority} /></td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full border bg-secondary px-2.5 py-0.5 text-xs capitalize text-secondary-foreground">
                          {ticket.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3"><SLAStatusBadge status={ticket.slaStatus} /></td>
                      <td className="px-4 py-3 w-36">
                        {slaInfo && (
                          <SLAProgressBar
                            percent={slaInfo.percentConsumed}
                            showLabel={false}
                            height="sm"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3"><SLACountdown ticket={ticket} /></td>
                      <td className="px-4 py-3 text-xs text-muted-foreground truncate max-w-[100px]">
                        {ticket.assignedTo}
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                        {formatDistanceToNow(ticket.createdAt, { addSuffix: true })}
                      </td>
                      <td className="px-4 py-3">
                        <ChevronRight className={cn('h-4 w-4 text-muted-foreground transition-transform', isSelected && 'rotate-90')} />
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-4 py-12 text-center text-sm text-muted-foreground">
                      No tickets match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Detail panel overlay */}
      {selectedTicket && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30"
            onClick={() => setSelectedTicket(null)}
          />
          <TicketDetailPanel
            ticket={selectedTicket}
            onClose={() => setSelectedTicket(null)}
          />
        </>
      )}
    </div>
  );
}

import { useMemo } from 'react';
import { useTicketStore } from '@/store/ticketStore';
import { usePriorityStore } from '@/store/priorityStore';
import { computeSLAInfo } from '@/lib/slaCalculations';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { SLAStatusBadge } from '@/components/shared/SLAStatusBadge';
import { SLACountdown } from '@/components/shared/SLACountdown';
import { SLAProgressBar } from '@/components/shared/SLAProgressBar';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import {
  Ticket,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SLAPriorityLevel } from '@/types';

const PRIORITY_COLORS: Record<SLAPriorityLevel, string> = {
  low: '#3b82f6',
  medium: '#f59e0b',
  major: '#f97316',
  critical: '#ef4444',
};

export function DashboardPage() {
  const tickets = useTicketStore((s) => s.tickets);
  const getDashboardStats = useTicketStore((s) => s.getDashboardStats);
  const getPriorityByLevel = usePriorityStore((s) => s.getPriorityByLevel);
  const navigate = useNavigate();

  const stats = getDashboardStats();

  const recentTickets = useMemo(
    () =>
      [...tickets]
        .filter((t) => t.status !== 'resolved' && t.status !== 'closed')
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 8),
    [tickets]
  );

  // Chart: SLA status by priority
  const slaByPriority = useMemo(() => {
    const levels: SLAPriorityLevel[] = ['low', 'medium', 'major', 'critical'];
    return levels.map((level) => {
      const byLevel = tickets.filter((t) => t.priority === level && t.status !== 'closed');
      return {
        name: level.charAt(0).toUpperCase() + level.slice(1),
        'On Track': byLevel.filter((t) => t.slaStatus === 'on_track').length,
        'At Risk': byLevel.filter((t) => t.slaStatus === 'at_risk').length,
        Breached: byLevel.filter((t) => t.slaStatus === 'breached').length,
      };
    });
  }, [tickets]);

  // Chart: ticket distribution by priority
  const priorityDist = useMemo(() => {
    const levels: SLAPriorityLevel[] = ['low', 'medium', 'major', 'critical'];
    return levels.map((level) => ({
      name: level.charAt(0).toUpperCase() + level.slice(1),
      value: tickets.filter((t) => t.priority === level).length,
      color: PRIORITY_COLORS[level],
    }));
  }, [tickets]);

  const summaryCards = [
    {
      title: 'Open Tickets',
      value: stats.totalOpen,
      sub: `${stats.totalInProgress} in progress`,
      icon: Ticket,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      title: 'On Track',
      value: stats.onTrack,
      sub: `${stats.slaComplianceRate}% compliance`,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    {
      title: 'At Risk',
      value: stats.atRisk,
      sub: 'Approaching SLA limit',
      icon: AlertTriangle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      title: 'SLA Breached',
      value: stats.breached,
      sub: 'Immediate action needed',
      icon: XCircle,
      color: 'text-red-600',
      bg: 'bg-red-50',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="relative overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="mt-1 text-3xl font-bold text-foreground">{card.value}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{card.sub}</p>
                  </div>
                  <div className={cn('rounded-lg p-2.5', card.bg)}>
                    <Icon className={cn('h-5 w-5', card.color)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* SLA by priority bar chart */}
        <Card className="lg:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">SLA Status by Priority</CardTitle>
            <CardDescription className="text-xs">Current ticket distribution across SLA states</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={slaByPriority} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="On Track" fill="#22c55e" radius={[2, 2, 0, 0]} />
                <Bar dataKey="At Risk" fill="#eab308" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Breached" fill="#ef4444" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Priority distribution pie chart */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Tickets by Priority</CardTitle>
            <CardDescription className="text-xs">Distribution across priority levels</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={priorityDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {priorityDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent tickets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div>
            <CardTitle className="text-sm font-semibold">Active Tickets</CardTitle>
            <CardDescription className="text-xs">Sorted by creation time, newest first</CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/tickets')} className="gap-1 text-xs">
            View all <ArrowRight className="h-3 w-3" />
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">Ticket</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">Priority</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">SLA Status</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground w-36">SLA Usage</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">Time Left</th>
                  <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">Assigned</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((ticket) => {
                  const priority = getPriorityByLevel(ticket.priority);
                  const slaInfo = priority ? computeSLAInfo(ticket, priority) : null;
                  return (
                    <tr
                      key={ticket.id}
                      className="border-b last:border-0 hover:bg-muted/20 transition-colors cursor-pointer"
                      onClick={() => navigate('/tickets')}
                    >
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-foreground truncate max-w-[260px]">{ticket.title}</p>
                          <p className="text-xs text-muted-foreground">{ticket.id}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge level={ticket.priority} />
                      </td>
                      <td className="px-4 py-3">
                        <SLAStatusBadge status={ticket.slaStatus} />
                      </td>
                      <td className="px-4 py-3 w-36">
                        {slaInfo && (
                          <SLAProgressBar
                            percent={slaInfo.percentConsumed}
                            showLabel={false}
                            height="sm"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <SLACountdown ticket={ticket} />
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-muted-foreground truncate max-w-[120px]">{ticket.assignedTo}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Quick stats row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-blue-50 p-3">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">SLA Compliance</p>
              <p className="text-2xl font-bold">{stats.slaComplianceRate}%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-purple-50 p-3">
              <Clock className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Resolution</p>
              <p className="text-2xl font-bold">{stats.avgResolutionHours}h</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-emerald-50 p-3">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Resolved Today</p>
              <p className="text-2xl font-bold">{stats.resolvedToday}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useAlertStore } from '@/store/alertStore';
import { useEscalationStore } from '@/store/escalationStore';
import { useTicketStore } from '@/store/ticketStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { cn } from '@/lib/utils';
import { formatTimeAgo } from '@/lib/utils';
import type { Alert, AlertType, SLAPriorityLevel, NotificationChannel } from '@/types';
import {
  Bell,
  BellOff,
  AlertTriangle,
  XCircle,
  Info,
  CheckCircle2,
  Mail,
  MessageSquare,
  Check,
  CheckCheck,
  Zap,
  Timer,
  Play,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';

const ALERT_TYPE_CONFIG: Record<AlertType, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  reminder: {
    label: 'Reminder',
    icon: Bell,
    color: 'text-blue-600',
    bg: 'bg-blue-50 border-blue-200',
  },
  escalation: {
    label: 'Escalation',
    icon: AlertTriangle,
    color: 'text-amber-600',
    bg: 'bg-amber-50 border-amber-200',
  },
  breach: {
    label: 'Breach',
    icon: XCircle,
    color: 'text-red-600',
    bg: 'bg-red-50 border-red-200',
  },
};

const CHANNEL_ICONS: Record<NotificationChannel, React.ElementType> = {
  email: Mail,
  sms: MessageSquare,
  in_app: Bell,
};
const CHANNEL_LABELS: Record<NotificationChannel, string> = {
  email: 'Email',
  sms: 'SMS',
  in_app: 'In-App',
};

const PRIORITY_LEVELS: SLAPriorityLevel[] = ['low', 'medium', 'major', 'critical'];

// ─── Alert Card ───────────────────────────────────────────────────────────────

function AlertCard({ alert, onMarkRead }: { alert: Alert; onMarkRead: (id: string) => void }) {
  const typeConfig = ALERT_TYPE_CONFIG[alert.type];
  const TypeIcon = typeConfig.icon;

  return (
    <div
      className={cn(
        'relative rounded-xl border p-4 transition-all',
        alert.read ? 'bg-card opacity-70' : typeConfig.bg,
        !alert.read && 'shadow-sm'
      )}
    >
      {!alert.read && (
        <span className="absolute right-3 top-3 h-2 w-2 rounded-full bg-primary animate-pulse" />
      )}

      <div className="flex items-start gap-3">
        <div
          className={cn(
            'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
            alert.read ? 'bg-muted' : 'bg-white/70'
          )}
        >
          <TypeIcon className={cn('h-4 w-4', alert.read ? 'text-muted-foreground' : typeConfig.color)} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                alert.read ? 'bg-muted text-muted-foreground border-muted' : typeConfig.bg
              )}
            >
              {typeConfig.label}
            </span>
            <PriorityBadge level={alert.priority} size="sm" />
            {alert.escalationLevel && (
              <span className="text-[10px] font-medium text-muted-foreground">
                Level {alert.escalationLevel} Escalation
              </span>
            )}
          </div>

          <p className={cn('mt-1.5 text-sm', alert.read ? 'text-muted-foreground' : 'font-medium text-foreground')}>
            {alert.message}
          </p>

          <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
            <span>#{alert.ticketId}</span>
            {alert.percentConsumed != null && (
              <span className={cn(
                'font-medium',
                alert.percentConsumed >= 100 ? 'text-red-600' :
                alert.percentConsumed >= 75 ? 'text-amber-600' : 'text-blue-600'
              )}>
                {alert.percentConsumed}% consumed
              </span>
            )}
            <span>{formatTimeAgo(alert.createdAt)}</span>
          </div>
        </div>

        {!alert.read && (
          <button
            onClick={() => onMarkRead(alert.id)}
            className="flex-shrink-0 rounded p-1 hover:bg-white/50 transition-colors"
            title="Mark as read"
          >
            <Check className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Alert Config Panel ───────────────────────────────────────────────────────

function AlertConfigPanel() {
  const alertConfigs = useEscalationStore((s) => s.alertConfigs);
  const updateAlertConfig = useEscalationStore((s) => s.updateAlertConfig);

  return (
    <div className="space-y-4">
      {PRIORITY_LEVELS.map((level) => {
        const config = alertConfigs.find((c) => c.priorityLevel === level);
        if (!config) return null;

        return (
          <Card key={level} className="overflow-hidden">
            <div
              className="h-0.5"
              style={{
                backgroundColor:
                  level === 'critical' ? '#ef4444' :
                  level === 'major' ? '#f97316' :
                  level === 'medium' ? '#f59e0b' : '#3b82f6'
              }}
            />
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <PriorityBadge level={level} size="md" />
                <span className="text-xs text-muted-foreground">
                  Cooldown: {config.cooldownMinutes}m
                </span>
              </div>

              <div className="space-y-3">
                {/* Notification types */}
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'reminderEnabled', label: 'Reminders', icon: Bell },
                      { key: 'escalationEnabled', label: 'Escalations', icon: AlertTriangle },
                      { key: 'breachEnabled', label: 'Breaches', icon: XCircle },
                    ] as { key: keyof typeof config; label: string; icon: React.ElementType }[]
                  ).map(({ key, label, icon: Icon }) => (
                    <div
                      key={key}
                      className={cn(
                        'flex flex-col items-center justify-center rounded-lg border p-2.5 cursor-pointer transition-colors',
                        config[key]
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:bg-muted/50'
                      )}
                      onClick={() => updateAlertConfig(level, { [key]: !config[key] })}
                    >
                      <Icon className={cn('h-4 w-4 mb-1', config[key] ? 'text-primary' : 'text-muted-foreground')} />
                      <span className="text-[10px] font-medium">{label}</span>
                    </div>
                  ))}
                </div>

                {/* Channels */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] text-muted-foreground mr-1">Channels:</span>
                  {(['email', 'sms', 'in_app'] as NotificationChannel[]).map((ch) => {
                    const Icon = CHANNEL_ICONS[ch];
                    const enabled = config.enabledChannels.includes(ch);
                    return (
                      <button
                        key={ch}
                        onClick={() => {
                          const channels = enabled
                            ? config.enabledChannels.filter((c) => c !== ch)
                            : [...config.enabledChannels, ch];
                          updateAlertConfig(level, { enabledChannels: channels });
                        }}
                        className={cn(
                          'flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium transition-colors',
                          enabled
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border text-muted-foreground hover:bg-muted'
                        )}
                      >
                        <Icon className="h-2.5 w-2.5" />
                        {CHANNEL_LABELS[ch]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

// ─── Simulation Panel ─────────────────────────────────────────────────────────

function SimulationPanel() {
  const tickets = useTicketStore((s) => s.tickets);
  const addAlert = useAlertStore((s) => s.addAlert);
  const clockMultiplier = useAlertStore((s) => s.clockMultiplier);
  const setClockMultiplier = useAlertStore((s) => s.setClockMultiplier);
  const triggerManualBreach = useAlertStore((s) => s.triggerManualBreach);
  const triggerManualReminder = useAlertStore((s) => s.triggerManualReminder);

  const openTickets = tickets.filter((t) => t.status !== 'resolved' && t.status !== 'closed');
  const [selectedTicketId, setSelectedTicketId] = useState(openTickets[0]?.id ?? '');

  const selectedTicket = openTickets.find((t) => t.id === selectedTicketId);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Zap className="h-4 w-4 text-amber-500" />
          Simulation Controls
        </CardTitle>
        <CardDescription className="text-xs">
          Manually trigger alerts and adjust clock speed for demo purposes.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Clock multiplier */}
        <div>
          <p className="mb-2 text-xs font-medium">Clock Speed Multiplier</p>
          <div className="flex gap-2">
            {[1, 5, 10, 30, 100].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setClockMultiplier(m);
                  toast.info(`Clock speed set to ${m}x`);
                }}
                className={cn(
                  'flex-1 rounded-lg border py-2 text-xs font-semibold transition-colors',
                  clockMultiplier === m
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border hover:bg-muted'
                )}
              >
                {m}x
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground">
            Speeds up SLA time calculation for demonstration. Real time: 1x.
          </p>
        </div>

        <Separator />

        {/* Manual alert triggers */}
        <div>
          <p className="mb-2 text-xs font-medium">Trigger Manual Alert</p>
          <select
            value={selectedTicketId}
            onChange={(e) => setSelectedTicketId(e.target.value)}
            className="mb-3 w-full rounded-md border bg-background px-3 py-2 text-xs"
          >
            {openTickets.map((t) => (
              <option key={t.id} value={t.id}>
                {t.id} — {t.title.substring(0, 40)}...
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs text-amber-700 border-amber-300 hover:bg-amber-50"
              onClick={() => {
                if (selectedTicket) {
                  triggerManualReminder(selectedTicket.id, selectedTicket.title, selectedTicket.priority);
                  toast.warning(`Reminder triggered for ${selectedTicket.id}`);
                }
              }}
            >
              <Bell className="h-3.5 w-3.5" />
              Trigger Reminder
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1 text-xs text-red-700 border-red-300 hover:bg-red-50"
              onClick={() => {
                if (selectedTicket) {
                  triggerManualBreach(selectedTicket.id, selectedTicket.title, selectedTicket.priority);
                  toast.error(`SLA breach triggered for ${selectedTicket.id}`);
                }
              }}
            >
              <XCircle className="h-3.5 w-3.5" />
              Trigger Breach
            </Button>
          </div>
        </div>

        <Separator />

        {/* Scenario buttons */}
        <div>
          <p className="mb-2 text-xs font-medium">Preset Scenarios</p>
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 gap-1.5 text-xs justify-start"
              onClick={() => {
                const critical = openTickets.filter((t) => t.priority === 'critical');
                critical.slice(0, 2).forEach((t) => {
                  addAlert({
                    ticketId: t.id,
                    ticketTitle: t.title,
                    type: 'escalation',
                    message: `CRITICAL ticket escalated to Director level — ${t.title}`,
                    priority: 'critical',
                    escalationLevel: 4,
                    percentConsumed: 90,
                  });
                });
                toast.error('Critical escalation scenario triggered!', { duration: 5000 });
              }}
            >
              <TrendingUp className="h-3.5 w-3.5 text-red-500" />
              Mass Critical Escalation
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 gap-1.5 text-xs justify-start"
              onClick={() => {
                PRIORITY_LEVELS.forEach((level) => {
                  const t = openTickets.find((tk) => tk.priority === level);
                  if (t) {
                    addAlert({
                      ticketId: t.id,
                      ticketTitle: t.title,
                      type: 'reminder',
                      message: `SLA reminder: ${t.title} at 75%`,
                      priority: level,
                      percentConsumed: 75,
                    });
                  }
                });
                toast.info('Reminders triggered for all priority levels');
              }}
            >
              <Bell className="h-3.5 w-3.5 text-blue-500" />
              Trigger All Reminders
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function AlertsPage() {
  const alerts = useAlertStore((s) => s.alerts);
  const markRead = useAlertStore((s) => s.markRead);
  const markAllRead = useAlertStore((s) => s.markAllRead);
  const getUnreadCount = useAlertStore((s) => s.getUnreadCount);
  const unread = getUnreadCount();

  const [tab, setTab] = useState<'all' | AlertType>('all');

  const filtered = tab === 'all' ? alerts : alerts.filter((a) => a.type === tab);

  const stats = {
    all: alerts.length,
    reminder: alerts.filter((a) => a.type === 'reminder').length,
    escalation: alerts.filter((a) => a.type === 'escalation').length,
    breach: alerts.filter((a) => a.type === 'breach').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Alerts & Reminders</h2>
          <p className="text-sm text-muted-foreground">
            SLA notifications, escalation triggers, and breach alerts.
          </p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead} className="gap-1.5 text-xs">
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read ({unread})
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Alerts list */}
        <div className="xl:col-span-2 space-y-4">
          {/* Summary stats */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { key: 'all', label: 'Total', color: 'text-foreground', bg: 'bg-secondary' },
              { key: 'reminder', label: 'Reminders', color: 'text-blue-700', bg: 'bg-blue-50' },
              { key: 'escalation', label: 'Escalations', color: 'text-amber-700', bg: 'bg-amber-50' },
              { key: 'breach', label: 'Breaches', color: 'text-red-700', bg: 'bg-red-50' },
            ].map(({ key, label, color, bg }) => (
              <Card
                key={key}
                className={cn('cursor-pointer transition-all', tab === key && 'ring-2 ring-primary')}
                onClick={() => setTab(key as typeof tab)}
              >
                <CardContent className="p-3 text-center">
                  <p className={cn('text-2xl font-bold', color)}>
                    {stats[key as keyof typeof stats]}
                  </p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Tabs */}
          <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
            <TabsList>
              <TabsTrigger value="all" className="text-xs">
                All <span className="ml-1 rounded-full bg-muted px-1.5 text-[9px] font-bold">{stats.all}</span>
              </TabsTrigger>
              <TabsTrigger value="reminder" className="text-xs">
                Reminders <span className="ml-1 rounded-full bg-muted px-1.5 text-[9px] font-bold">{stats.reminder}</span>
              </TabsTrigger>
              <TabsTrigger value="escalation" className="text-xs">
                Escalations <span className="ml-1 rounded-full bg-muted px-1.5 text-[9px] font-bold">{stats.escalation}</span>
              </TabsTrigger>
              <TabsTrigger value="breach" className="text-xs">
                Breaches <span className="ml-1 rounded-full bg-muted px-1.5 text-[9px] font-bold">{stats.breach}</span>
              </TabsTrigger>
            </TabsList>

            {(['all', 'reminder', 'escalation', 'breach'] as const).map((t) => (
              <TabsContent key={t} value={t} className="mt-3 space-y-2">
                {filtered.length === 0 ? (
                  <div className="rounded-xl border border-dashed p-10 text-center">
                    <BellOff className="mx-auto h-8 w-8 text-muted-foreground/40" />
                    <p className="mt-2 text-sm text-muted-foreground">No {t === 'all' ? '' : t} alerts</p>
                  </div>
                ) : (
                  filtered.map((alert) => (
                    <AlertCard key={alert.id} alert={alert} onMarkRead={markRead} />
                  ))
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Simulation */}
          <SimulationPanel />

          {/* Alert Config */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                <Bell className="h-4 w-4 text-muted-foreground" />
                Alert Configuration
              </CardTitle>
              <CardDescription className="text-xs">
                Enable/disable alert types and channels per priority.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <AlertConfigPanel />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

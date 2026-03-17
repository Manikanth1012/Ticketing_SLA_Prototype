import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEscalationStore } from '@/store/escalationStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { cn } from '@/lib/utils';
import type { EscalationRule, OrgNode, SLAPriorityLevel, NotificationChannel } from '@/types';
import {
  Users,
  Mail,
  MessageSquare,
  Bell,
  Plus,
  Trash2,
  Edit2,
  ChevronRight,
  ChevronDown,
  Building,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

const PRIORITY_LEVELS: SLAPriorityLevel[] = ['low', 'medium', 'major', 'critical'];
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

// ─── Org Tree ────────────────────────────────────────────────────────────────

function OrgNodeCard({
  node,
  depth,
  selectedIds,
  onToggle,
}: {
  node: OrgNode;
  depth: number;
  selectedIds?: string[];
  onToggle?: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isSelected = selectedIds?.includes(node.id);
  const levelColors: Record<number, string> = {
    4: 'bg-purple-100 text-purple-700 border-purple-200',
    3: 'bg-blue-100 text-blue-700 border-blue-200',
    2: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    1: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  const levelLabels: Record<number, string> = {
    4: 'Director',
    3: 'Manager',
    2: 'L2 Support',
    1: 'L1 Support',
  };

  return (
    <div className={cn('relative', depth > 0 && 'ml-8')}>
      {/* Connector lines */}
      {depth > 0 && (
        <>
          <div className="absolute -left-4 top-5 h-px w-4 bg-border" />
          <div className="absolute -left-4 top-0 h-5 w-px bg-border" />
        </>
      )}

      <div
        className={cn(
          'group relative flex items-start gap-3 rounded-lg border p-3 transition-all',
          isSelected
            ? 'border-primary bg-primary/5 shadow-sm'
            : 'border-border bg-card hover:border-primary/40 hover:bg-accent/30',
          onToggle && 'cursor-pointer'
        )}
        onClick={() => onToggle?.(node.id)}
      >
        {/* Avatar */}
        <div
          className={cn(
            'flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold',
            levelColors[node.level] ?? 'bg-muted text-foreground'
          )}
        >
          {node.name.split(' ').map((n) => n[0]).join('')}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold leading-tight truncate">{node.name}</p>
            <span
              className={cn(
                'inline-flex rounded-full border px-2 py-0 text-[10px] font-medium',
                levelColors[node.level] ?? 'bg-muted'
              )}
            >
              {levelLabels[node.level] ?? `L${node.level}`}
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate">{node.role}</p>
          <p className="text-xs text-muted-foreground truncate">{node.email}</p>
        </div>

        {node.children.length > 0 && !onToggle && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="ml-auto flex-shrink-0 rounded p-1 hover:bg-muted"
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        )}

        {isSelected && (
          <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary">
            <span className="text-[10px] font-bold text-primary-foreground">✓</span>
          </div>
        )}
      </div>

      {expanded && !onToggle && node.children.length > 0 && (
        <div className="relative mt-1 space-y-1">
          <div className="absolute left-0 top-0 h-full w-px bg-border -ml-0" />
          {node.children.map((child) => (
            <OrgNodeCard
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedIds={selectedIds}
              onToggle={onToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Escalation Rule Card ─────────────────────────────────────────────────────

function EscalationRuleCard({
  rule,
  onEdit,
  onDelete,
}: {
  rule: EscalationRule;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const getOrgNodeById = useEscalationStore((s) => s.getOrgNodeById);
  const notifyNodes = rule.notifyOrgNodeIds.map((id) => getOrgNodeById(id)).filter(Boolean) as OrgNode[];

  const levelBg = ['', 'bg-slate-100', 'bg-blue-100', 'bg-orange-100', 'bg-red-100'];
  const levelText = ['', 'text-slate-700', 'text-blue-700', 'text-orange-700', 'text-red-700'];

  return (
    <div
      className={cn(
        'rounded-xl border p-4 transition-all',
        rule.isActive ? 'border-border bg-card' : 'border-border/50 bg-muted/20 opacity-60'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
              levelBg[rule.escalationLevel] ?? 'bg-muted',
              levelText[rule.escalationLevel] ?? 'text-foreground'
            )}
          >
            L{rule.escalationLevel}
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">{rule.name}</p>
            <p className="text-xs text-muted-foreground">Triggers at {rule.triggerAtPercent}% SLA consumed</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={onEdit} className="h-7 w-7">
            <Edit2 className="h-3 w-3" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onDelete} className="h-7 w-7 text-destructive hover:text-destructive">
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {/* Trigger bar */}
        <div className="relative h-2 w-full rounded-full bg-muted">
          <div
            className={cn(
              'h-2 rounded-full',
              rule.triggerAtPercent >= 100 ? 'bg-red-500' :
              rule.triggerAtPercent >= 75 ? 'bg-amber-500' :
              rule.triggerAtPercent >= 50 ? 'bg-yellow-400' : 'bg-blue-400'
            )}
            style={{ width: `${Math.min(rule.triggerAtPercent, 100)}%` }}
          />
          <div
            className="absolute top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white shadow"
            style={{
              left: `${Math.min(rule.triggerAtPercent, 100)}%`,
              transform: 'translateX(-50%) translateY(-50%)',
              backgroundColor:
                rule.triggerAtPercent >= 100 ? '#ef4444' :
                rule.triggerAtPercent >= 75 ? '#f59e0b' : '#3b82f6',
            }}
          />
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {/* Channels */}
          <div className="flex items-center gap-1">
            {rule.channels.map((ch) => {
              const Icon = CHANNEL_ICONS[ch];
              return (
                <span
                  key={ch}
                  className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-xs"
                >
                  <Icon className="h-2.5 w-2.5" />
                  {CHANNEL_LABELS[ch]}
                </span>
              );
            })}
          </div>

          {/* Auto-escalate */}
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs border',
              rule.autoEscalate
                ? 'bg-amber-100 text-amber-700 border-amber-200'
                : 'bg-muted text-muted-foreground'
            )}
          >
            <Zap className="h-2.5 w-2.5" />
            {rule.autoEscalate ? 'Auto-escalate' : 'Manual'}
          </span>
        </div>

        {/* Notify nodes */}
        {notifyNodes.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-1">
            <Users className="h-3.5 w-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
            {notifyNodes.map((n) => (
              <span key={n.id} className="text-xs bg-muted rounded px-1.5 py-0.5">
                {n.name.split(' ')[0]}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Rule Dialog ──────────────────────────────────────────────────────────────

const ruleSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  escalationLevel: z.number().min(1).max(5),
  triggerAtPercent: z.number().min(1, 'Min 1%').max(200, 'Max 200%'),
  channels: z.array(z.enum(['email', 'sms', 'in_app'])).min(1, 'Select at least one channel'),
  autoEscalate: z.boolean(),
  message: z.string().optional(),
  isActive: z.boolean(),
});

type RuleFormData = z.infer<typeof ruleSchema>;

function RuleDialog({
  open,
  onClose,
  priorityLevel,
  editRule,
}: {
  open: boolean;
  onClose: () => void;
  priorityLevel: SLAPriorityLevel;
  editRule?: EscalationRule | null;
}) {
  const addRule = useEscalationStore((s) => s.addRule);
  const updateRule = useEscalationStore((s) => s.updateRule);
  const flatOrgNodes = useEscalationStore((s) => s.flatOrgNodes);
  const orgNodes = flatOrgNodes();
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>(
    editRule?.notifyOrgNodeIds ?? []
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RuleFormData>({
    resolver: zodResolver(ruleSchema),
    defaultValues: editRule
      ? {
          name: editRule.name,
          escalationLevel: editRule.escalationLevel,
          triggerAtPercent: editRule.triggerAtPercent,
          channels: editRule.channels,
          autoEscalate: editRule.autoEscalate,
          message: editRule.message,
          isActive: editRule.isActive,
        }
      : {
          name: '',
          escalationLevel: 1,
          triggerAtPercent: 75,
          channels: ['in_app', 'email'],
          autoEscalate: false,
          isActive: true,
        },
  });

  const channels = watch('channels');
  const autoEscalate = watch('autoEscalate');
  const isActive = watch('isActive');

  const toggleChannel = (ch: NotificationChannel) => {
    const current = channels ?? [];
    setValue(
      'channels',
      current.includes(ch) ? current.filter((c) => c !== ch) : [...current, ch]
    );
  };

  const toggleNode = (id: string) => {
    setSelectedNodeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onSubmit = (data: RuleFormData) => {
    const ruleData = {
      ...data,
      priorityLevel,
      notifyOrgNodeIds: selectedNodeIds,
    };
    if (editRule) {
      updateRule(editRule.id, ruleData);
      toast.success('Escalation rule updated');
    } else {
      addRule(ruleData);
      toast.success('Escalation rule added');
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PriorityBadge level={priorityLevel} size="sm" />
            {editRule ? 'Edit' : 'Add'} Escalation Rule
          </DialogTitle>
          <DialogDescription>
            Define when and how to escalate {priorityLevel} priority tickets.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label className="text-xs">Rule Name</Label>
              <Input {...register('name')} placeholder="e.g. Critical – Manager Alert" className="h-9" />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Escalation Level</Label>
              <Select
                defaultValue={String(editRule?.escalationLevel ?? 1)}
                onValueChange={(v) => setValue('escalationLevel', parseInt(v))}
              >
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4].map((l) => (
                    <SelectItem key={l} value={String(l)}>Level {l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Trigger at % SLA consumed</Label>
              <Input
                type="number"
                min={1}
                max={200}
                {...register('triggerAtPercent', { valueAsNumber: true })}
                className="h-9"
              />
              {errors.triggerAtPercent && (
                <p className="text-xs text-destructive">{errors.triggerAtPercent.message}</p>
              )}
            </div>
          </div>

          {/* Channels */}
          <div className="space-y-2">
            <Label className="text-xs">Notification Channels</Label>
            <div className="flex gap-2">
              {(['email', 'sms', 'in_app'] as NotificationChannel[]).map((ch) => {
                const Icon = CHANNEL_ICONS[ch];
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggleChannel(ch)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                      channels?.includes(ch)
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:bg-muted'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {CHANNEL_LABELS[ch]}
                  </button>
                );
              })}
            </div>
            {errors.channels && <p className="text-xs text-destructive">{errors.channels.message}</p>}
          </div>

          {/* Notify people */}
          <div className="space-y-2">
            <Label className="text-xs">Notify People ({selectedNodeIds.length} selected)</Label>
            <div className="rounded-lg border bg-muted/20 p-3 max-h-48 overflow-y-auto space-y-1">
              {orgNodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => toggleNode(node.id)}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 transition-colors',
                    selectedNodeIds.includes(node.id)
                      ? 'bg-primary/10 text-primary'
                      : 'hover:bg-muted'
                  )}
                >
                  <div
                    className={cn(
                      'h-5 w-5 flex-shrink-0 rounded-full border-2 flex items-center justify-center text-[9px] font-bold',
                      selectedNodeIds.includes(node.id)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border'
                    )}
                  >
                    {selectedNodeIds.includes(node.id) ? '✓' : node.name[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{node.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{node.role}</p>
                  </div>
                  <span className="text-[10px] text-muted-foreground">L{node.level}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Message */}
          <div className="space-y-1.5">
            <Label className="text-xs">Escalation Message (optional)</Label>
            <Textarea
              {...register('message')}
              placeholder="Describe the escalation context..."
              className="resize-none text-sm"
              rows={2}
            />
          </div>

          {/* Toggles */}
          <div className="flex gap-4">
            <div className="flex flex-1 items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-xs font-medium">Auto Escalate</p>
                <p className="text-[10px] text-muted-foreground">Escalate automatically</p>
              </div>
              <Switch checked={autoEscalate} onCheckedChange={(v) => setValue('autoEscalate', v)} />
            </div>
            <div className="flex flex-1 items-center justify-between rounded-lg border p-3">
              <div>
                <p className="text-xs font-medium">Active</p>
                <p className="text-[10px] text-muted-foreground">Rule is enabled</p>
              </div>
              <Switch checked={isActive} onCheckedChange={(v) => setValue('isActive', v)} />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="submit" size="sm">{editRule ? 'Save Changes' : 'Add Rule'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function EscalationPage() {
  const orgHierarchy = useEscalationStore((s) => s.orgHierarchy);
  const getRulesByPriority = useEscalationStore((s) => s.getRulesByPriority);
  const deleteRule = useEscalationStore((s) => s.deleteRule);
  const [addingForPriority, setAddingForPriority] = useState<SLAPriorityLevel | null>(null);
  const [editingRule, setEditingRule] = useState<EscalationRule | null>(null);
  const [activeTab, setActiveTab] = useState<SLAPriorityLevel>('critical');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold">Escalation Management</h2>
        <p className="text-sm text-muted-foreground">
          Configure who gets notified and when for SLA breaches across your organization.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        {/* Org Hierarchy Tree */}
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Building className="h-4 w-4 text-muted-foreground" />
              Organization Hierarchy
            </CardTitle>
            <CardDescription className="text-xs">
              Your escalation path from L1 support to Director
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2 overflow-x-auto pb-2">
              {orgHierarchy.map((root) => (
                <div key={root.id} className="space-y-1">
                  <OrgNodeCard node={root} depth={0} />
                  <div className="relative ml-8 space-y-1">
                    {root.children.map((child) => (
                      <div key={child.id}>
                        <div className="relative">
                          <div className="absolute -left-4 top-5 h-px w-4 bg-border" />
                          <OrgNodeCard node={child} depth={1} />
                        </div>
                        <div className="ml-8 space-y-1 relative">
                          {child.children.map((grandchild) => (
                            <div key={grandchild.id} className="relative">
                              <div className="absolute -left-4 top-5 h-px w-4 bg-border" />
                              <OrgNodeCard node={grandchild} depth={2} />
                              {grandchild.children.length > 0 && (
                                <div className="ml-8 space-y-1">
                                  {grandchild.children.map((great) => (
                                    <div key={great.id} className="relative">
                                      <div className="absolute -left-4 top-5 h-px w-4 bg-border" />
                                      <OrgNodeCard node={great} depth={3} />
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Legend */}
            <Separator className="my-4" />
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">Level Legend</p>
              {[
                { level: 4, label: 'Director', color: 'bg-purple-100 text-purple-700' },
                { level: 3, label: 'Manager', color: 'bg-blue-100 text-blue-700' },
                { level: 2, label: 'L2 Senior Support', color: 'bg-emerald-100 text-emerald-700' },
                { level: 1, label: 'L1 Support', color: 'bg-slate-100 text-slate-700' },
              ].map(({ level, label, color }) => (
                <div key={level} className="flex items-center gap-2">
                  <span className={cn('inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold', color)}>
                    L{level}
                  </span>
                  <span className="text-xs text-muted-foreground">{label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Escalation Rules by Priority */}
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              Escalation Rules
            </CardTitle>
            <CardDescription className="text-xs">
              Define rules for each priority level. Rules trigger sequentially as SLA % increases.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as SLAPriorityLevel)}>
              <TabsList className="w-full grid grid-cols-4">
                {PRIORITY_LEVELS.map((level) => {
                  const rules = getRulesByPriority(level);
                  return (
                    <TabsTrigger key={level} value={level} className="gap-1.5 capitalize text-xs">
                      {level}
                      <span className="rounded-full bg-muted px-1.5 py-0.5 text-[9px] font-bold">
                        {rules.length}
                      </span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {PRIORITY_LEVELS.map((level) => {
                const rules = getRulesByPriority(level).sort(
                  (a, b) => a.triggerAtPercent - b.triggerAtPercent
                );
                return (
                  <TabsContent key={level} value={level} className="mt-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PriorityBadge level={level} />
                        <span className="text-xs text-muted-foreground">
                          {rules.length} escalation {rules.length === 1 ? 'rule' : 'rules'} configured
                        </span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => setAddingForPriority(level)}
                        className="h-7 gap-1 text-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Rule
                      </Button>
                    </div>

                    {rules.length === 0 ? (
                      <div className="rounded-lg border border-dashed p-8 text-center">
                        <AlertTriangle className="mx-auto h-6 w-6 text-muted-foreground/50" />
                        <p className="mt-2 text-sm text-muted-foreground">No escalation rules configured</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => setAddingForPriority(level)}
                        >
                          Add First Rule
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {rules.map((rule) => (
                          <EscalationRuleCard
                            key={rule.id}
                            rule={rule}
                            onEdit={() => setEditingRule(rule)}
                            onDelete={() => {
                              deleteRule(rule.id);
                              toast.success('Rule deleted');
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </TabsContent>
                );
              })}
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Add/Edit dialog */}
      {(addingForPriority || editingRule) && (
        <RuleDialog
          open
          onClose={() => {
            setAddingForPriority(null);
            setEditingRule(null);
          }}
          priorityLevel={editingRule?.priorityLevel ?? addingForPriority ?? 'medium'}
          editRule={editingRule}
        />
      )}
    </div>
  );
}

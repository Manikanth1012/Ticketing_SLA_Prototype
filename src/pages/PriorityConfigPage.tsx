import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { usePriorityStore } from '@/store/priorityStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { PriorityBadge } from '@/components/shared/PriorityBadge';
import { cn } from '@/lib/utils';
import { formatDuration } from '@/lib/utils';
import type { Priority } from '@/types';
import { Edit2, RotateCcw, Clock, Bell, CheckCircle2, Plus, Trash2, Info } from 'lucide-react';
import { toast } from 'sonner';

const prioritySchema = z.object({
  responseTimeHours: z.number().min(0.1, 'Minimum 0.1 hours').max(720, 'Maximum 720 hours'),
  resolutionTimeHours: z.number().min(0.5, 'Minimum 0.5 hours').max(2160, 'Maximum 2160 hours'),
  reminderThresholds: z.array(z.number().min(1).max(99)).min(1, 'At least one threshold'),
  isActive: z.boolean(),
});

type PriorityFormData = z.infer<typeof prioritySchema>;

function PriorityPreviewCard({ priority, draft }: { priority: Priority; draft: Partial<Priority> }) {
  const merged = { ...priority, ...draft };
  return (
    <div
      className="rounded-xl border-2 p-4 transition-all"
      style={{ borderColor: merged.color + '60', backgroundColor: merged.color + '08' }}
    >
      <div className="flex items-center justify-between mb-3">
        <PriorityBadge level={priority.level} size="md" />
        <span className={cn(
          'text-xs font-medium px-2 py-0.5 rounded-full',
          merged.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-muted text-muted-foreground'
        )}>
          {merged.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-white/60 p-2.5">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" /> Response
          </p>
          <p className="mt-0.5 text-sm font-bold">{formatDuration(merged.responseTimeHours ?? 0)}</p>
        </div>
        <div className="rounded-lg bg-white/60 p-2.5">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> Resolution
          </p>
          <p className="mt-0.5 text-sm font-bold">{formatDuration(merged.resolutionTimeHours ?? 0)}</p>
        </div>
        <div className="col-span-2 rounded-lg bg-white/60 p-2.5">
          <p className="text-xs text-muted-foreground flex items-center gap-1 mb-1.5">
            <Bell className="h-3 w-3" /> Reminders at
          </p>
          <div className="flex flex-wrap gap-1">
            {(merged.reminderThresholds ?? []).map((t) => (
              <span
                key={t}
                className="rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                style={{ backgroundColor: merged.color }}
              >
                {t}%
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function EditPriorityDialog({
  priority,
  open,
  onClose,
}: {
  priority: Priority;
  open: boolean;
  onClose: () => void;
}) {
  const updatePriority = usePriorityStore((s) => s.updatePriority);
  const [thresholdInput, setThresholdInput] = useState('');
  const [watchedValues, setWatchedValues] = useState<Partial<Priority>>({});

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset,
  } = useForm<PriorityFormData>({
    resolver: zodResolver(prioritySchema),
    defaultValues: {
      responseTimeHours: priority.responseTimeHours,
      resolutionTimeHours: priority.resolutionTimeHours,
      reminderThresholds: priority.reminderThresholds,
      isActive: priority.isActive,
    },
  });

  const thresholds = watch('reminderThresholds');
  const isActive = watch('isActive');

  const addThreshold = () => {
    const val = parseInt(thresholdInput);
    if (isNaN(val) || val < 1 || val > 99) return;
    if (!thresholds.includes(val)) {
      const sorted = [...thresholds, val].sort((a, b) => a - b);
      setValue('reminderThresholds', sorted);
    }
    setThresholdInput('');
  };

  const removeThreshold = (t: number) => {
    setValue('reminderThresholds', thresholds.filter((x) => x !== t));
  };

  const onSubmit = (data: PriorityFormData) => {
    updatePriority(priority.id, data);
    toast.success(`${priority.label} priority updated successfully`);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PriorityBadge level={priority.level} size="md" />
            Edit Priority Configuration
          </DialogTitle>
          <DialogDescription>
            Configure SLA response and resolution times for {priority.label} priority tickets.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid grid-cols-5 gap-5 py-2">
            {/* Form fields */}
            <div className="col-span-3 space-y-5">
              {/* SLA Times */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  SLA Time Limits
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="responseTime" className="text-xs">Response Time (hours)</Label>
                    <Input
                      id="responseTime"
                      type="number"
                      step="0.5"
                      className="h-9"
                      {...register('responseTimeHours', { valueAsNumber: true })}
                      onChange={(e) => {
                        register('responseTimeHours').onChange(e);
                        setWatchedValues((v) => ({ ...v, responseTimeHours: parseFloat(e.target.value) }));
                      }}
                    />
                    {errors.responseTimeHours && (
                      <p className="text-xs text-destructive">{errors.responseTimeHours.message}</p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="resolutionTime" className="text-xs">Resolution Time (hours)</Label>
                    <Input
                      id="resolutionTime"
                      type="number"
                      step="0.5"
                      className="h-9"
                      {...register('resolutionTimeHours', { valueAsNumber: true })}
                      onChange={(e) => {
                        register('resolutionTimeHours').onChange(e);
                        setWatchedValues((v) => ({ ...v, resolutionTimeHours: parseFloat(e.target.value) }));
                      }}
                    />
                    {errors.resolutionTimeHours && (
                      <p className="text-xs text-destructive">{errors.resolutionTimeHours.message}</p>
                    )}
                  </div>
                </div>
                <div className="rounded-md bg-blue-50 border border-blue-200 p-2.5 flex gap-2">
                  <Info className="h-3.5 w-3.5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700">
                    Resolution time must always be greater than response time. Times apply to business hours.
                  </p>
                </div>
              </div>

              <Separator />

              {/* Reminder thresholds */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold flex items-center gap-1.5">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  Reminder Thresholds
                  <span className="text-xs font-normal text-muted-foreground ml-1">
                    (% of SLA time consumed)
                  </span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {thresholds.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => removeThreshold(t)}
                      className="group inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium hover:bg-destructive/10 hover:text-destructive transition-colors"
                    >
                      {t}%
                      <Trash2 className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100" />
                    </button>
                  ))}
                  {thresholds.length === 0 && (
                    <p className="text-xs text-destructive">At least one threshold required</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="e.g. 80"
                    min={1}
                    max={99}
                    value={thresholdInput}
                    onChange={(e) => setThresholdInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addThreshold())}
                    className="h-8 w-28 text-sm"
                  />
                  <Button type="button" variant="outline" size="sm" onClick={addThreshold} className="h-8 gap-1">
                    <Plus className="h-3.5 w-3.5" /> Add
                  </Button>
                </div>
              </div>

              <Separator />

              {/* Active toggle */}
              <div className="flex items-center justify-between rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">Priority Active</p>
                  <p className="text-xs text-muted-foreground">When disabled, no SLA rules apply</p>
                </div>
                <Switch
                  checked={isActive}
                  onCheckedChange={(v) => setValue('isActive', v)}
                />
              </div>
            </div>

            {/* Live preview */}
            <div className="col-span-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Live Preview
              </p>
              <PriorityPreviewCard priority={priority} draft={watchedValues} />
            </div>
          </div>

          <DialogFooter className="mt-4 gap-2">
            <Button type="button" variant="outline" onClick={onClose} size="sm">
              Cancel
            </Button>
            <Button type="submit" size="sm">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function PriorityConfigPage() {
  const priorities = usePriorityStore((s) => s.priorities);
  const resetToDefaults = usePriorityStore((s) => s.resetToDefaults);
  const [editingPriority, setEditingPriority] = useState<Priority | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Priority Configuration</h2>
          <p className="text-sm text-muted-foreground">
            Define SLA time limits and reminder thresholds for each priority level.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            resetToDefaults();
            toast.success('Priority settings reset to defaults');
          }}
          className="gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Defaults
        </Button>
      </div>

      {/* Priority cards grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {priorities.map((priority) => (
          <Card
            key={priority.id}
            className={cn(
              'relative overflow-hidden transition-all',
              !priority.isActive && 'opacity-60'
            )}
          >
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{ backgroundColor: priority.color }}
            />
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PriorityBadge level={priority.level} size="md" />
                  {!priority.isActive && (
                    <span className="text-xs text-muted-foreground">(Inactive)</span>
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingPriority(priority)}
                  className="h-7 gap-1 text-xs"
                >
                  <Edit2 className="h-3 w-3" />
                  Configure
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-2 gap-3">
                {/* Response time */}
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Response Time</span>
                  </div>
                  <p className="text-xl font-bold">{formatDuration(priority.responseTimeHours)}</p>
                  <p className="text-xs text-muted-foreground">{priority.responseTimeHours}h limit</p>
                </div>

                {/* Resolution time */}
                <div className="rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Resolution Time</span>
                  </div>
                  <p className="text-xl font-bold">{formatDuration(priority.resolutionTimeHours)}</p>
                  <p className="text-xs text-muted-foreground">{priority.resolutionTimeHours}h limit</p>
                </div>

                {/* Reminders */}
                <div className="col-span-2 rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                    <Bell className="h-3.5 w-3.5" />
                    <span>Alert Thresholds</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex flex-1 gap-1.5">
                      {priority.reminderThresholds.map((t, i) => (
                        <div key={t} className="flex-1 relative">
                          <div className="h-1.5 rounded-full bg-muted">
                            <div
                              className="h-1.5 rounded-full"
                              style={{ width: `${t}%`, backgroundColor: priority.color }}
                            />
                          </div>
                          <span
                            className="mt-1 block text-center text-xs font-semibold"
                            style={{ color: priority.color }}
                          >
                            {t}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* SLA comparison table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">SLA Time Comparison</CardTitle>
          <CardDescription className="text-xs">Side-by-side comparison of all priority SLA limits</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Priority</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Response SLA</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Resolution SLA</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Reminder Points</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {priorities.map((p) => (
                <tr key={p.id} className="border-b last:border-0 hover:bg-muted/10">
                  <td className="px-5 py-3">
                    <PriorityBadge level={p.level} />
                  </td>
                  <td className="px-5 py-3 font-medium">{formatDuration(p.responseTimeHours)}</td>
                  <td className="px-5 py-3 font-medium">{formatDuration(p.resolutionTimeHours)}</td>
                  <td className="px-5 py-3">
                    <div className="flex gap-1">
                      {p.reminderThresholds.map((t) => (
                        <span
                          key={t}
                          className="rounded-full px-2 py-0.5 text-xs font-semibold text-white"
                          style={{ backgroundColor: p.color }}
                        >
                          {t}%
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={cn(
                      'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium border',
                      p.isActive
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
                        : 'bg-muted text-muted-foreground'
                    )}>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Edit dialog */}
      {editingPriority && (
        <EditPriorityDialog
          priority={editingPriority}
          open={!!editingPriority}
          onClose={() => setEditingPriority(null)}
        />
      )}
    </div>
  );
}

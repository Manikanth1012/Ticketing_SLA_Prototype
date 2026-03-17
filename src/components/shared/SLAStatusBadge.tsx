import { cn } from '@/lib/utils';
import type { SLAStatus } from '@/types';
import { CheckCircle2, AlertTriangle, XCircle, PauseCircle } from 'lucide-react';

const statusConfig: Record<SLAStatus, {
  label: string;
  classes: string;
  Icon: React.ElementType;
  pulse: boolean;
}> = {
  on_track: {
    label: 'On Track',
    classes: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Icon: CheckCircle2,
    pulse: false,
  },
  at_risk: {
    label: 'At Risk',
    classes: 'bg-amber-100 text-amber-700 border-amber-200',
    Icon: AlertTriangle,
    pulse: true,
  },
  breached: {
    label: 'Breached',
    classes: 'bg-red-100 text-red-700 border-red-200',
    Icon: XCircle,
    pulse: false,
  },
  paused: {
    label: 'Resolved',
    classes: 'bg-slate-100 text-slate-600 border-slate-200',
    Icon: PauseCircle,
    pulse: false,
  },
};

interface SLAStatusBadgeProps {
  status: SLAStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export function SLAStatusBadge({ status, size = 'sm', className }: SLAStatusBadgeProps) {
  const config = statusConfig[status];
  const { Icon } = config;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        config.classes,
        config.pulse && 'animate-pulse-slow',
        className
      )}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} />
      {config.label}
    </span>
  );
}

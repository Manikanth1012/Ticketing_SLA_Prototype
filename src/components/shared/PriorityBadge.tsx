import { cn } from '@/lib/utils';
import type { SLAPriorityLevel } from '@/types';

const priorityConfig: Record<SLAPriorityLevel, { label: string; classes: string; dot: string }> = {
  low: {
    label: 'Low',
    classes: 'bg-blue-100 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
  },
  medium: {
    label: 'Medium',
    classes: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  major: {
    label: 'Major',
    classes: 'bg-orange-100 text-orange-700 border-orange-200',
    dot: 'bg-orange-500',
  },
  critical: {
    label: 'Critical',
    classes: 'bg-red-100 text-red-700 border-red-200',
    dot: 'bg-red-500',
  },
};

interface PriorityBadgeProps {
  level: SLAPriorityLevel;
  size?: 'sm' | 'md';
  showDot?: boolean;
  className?: string;
}

export function PriorityBadge({ level, size = 'sm', showDot = true, className }: PriorityBadgeProps) {
  const config = priorityConfig[level];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        config.classes,
        className
      )}
    >
      {showDot && <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />}
      {config.label}
    </span>
  );
}

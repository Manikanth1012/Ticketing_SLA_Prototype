import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { computeSLAInfo, formatTimeRemaining } from '@/lib/slaCalculations';
import { useAlertStore } from '@/store/alertStore';
import { usePriorityStore } from '@/store/priorityStore';
import type { Ticket } from '@/types';
import { Clock, AlertTriangle } from 'lucide-react';

interface SLACountdownProps {
  ticket: Ticket;
  className?: string;
}

export function SLACountdown({ ticket, className }: SLACountdownProps) {
  const getPriorityByLevel = usePriorityStore((s) => s.getPriorityByLevel);
  const clockMultiplier = useAlertStore((s) => s.clockMultiplier);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => forceUpdate((n) => n + 1), 10_000);
    return () => clearInterval(interval);
  }, []);

  const priority = getPriorityByLevel(ticket.priority);
  if (!priority) return null;

  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    return <span className="text-xs text-muted-foreground">Resolved</span>;
  }

  const info = computeSLAInfo(ticket, priority, clockMultiplier);
  const timeStr = formatTimeRemaining(info.hoursRemaining, info.isOverdue);

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {info.isOverdue ? (
        <AlertTriangle className="h-3.5 w-3.5 text-red-500 flex-shrink-0" />
      ) : info.percentConsumed >= 75 ? (
        <Clock className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
      ) : (
        <Clock className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
      )}
      <span
        className={cn(
          'text-xs font-mono font-medium',
          info.isOverdue
            ? 'text-red-600'
            : info.percentConsumed >= 75
            ? 'text-amber-600'
            : 'text-emerald-600'
        )}
      >
        {timeStr}
      </span>
    </div>
  );
}

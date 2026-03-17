import type { Ticket, Priority, SLAStatus } from '@/types';

export interface SLAInfo {
  status: SLAStatus;
  percentConsumed: number;       // 0–100+ (can exceed 100 if breached)
  hoursRemaining: number;        // negative if breached
  minutesRemaining: number;      // for display
  isOverdue: boolean;
  resolutionDeadline: Date;
  responseDeadline: Date;
}

export function computeSLAInfo(ticket: Ticket, priority: Priority, clockMultiplier = 1): SLAInfo {
  const now = new Date(
    ticket.createdAt.getTime() + (Date.now() - ticket.createdAt.getTime()) * clockMultiplier
  );

  const resolutionDeadline = new Date(
    ticket.createdAt.getTime() + priority.resolutionTimeHours * 3600 * 1000
  );
  const responseDeadline = new Date(
    ticket.createdAt.getTime() + priority.responseTimeHours * 3600 * 1000
  );

  // If ticket is resolved/closed, mark as paused
  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    return {
      status: 'paused',
      percentConsumed: 100,
      hoursRemaining: 0,
      minutesRemaining: 0,
      isOverdue: false,
      resolutionDeadline,
      responseDeadline,
    };
  }

  const totalMs = priority.resolutionTimeHours * 3600 * 1000;
  const elapsedMs = now.getTime() - ticket.createdAt.getTime();
  const percentConsumed = Math.min(Math.round((elapsedMs / totalMs) * 100), 999);

  const remainingMs = resolutionDeadline.getTime() - now.getTime();
  const hoursRemaining = remainingMs / 3600000;
  const minutesRemaining = Math.abs(Math.round(remainingMs / 60000));
  const isOverdue = remainingMs < 0;

  let status: SLAStatus;
  if (isOverdue) {
    status = 'breached';
  } else if (percentConsumed >= 75) {
    status = 'at_risk';
  } else {
    status = 'on_track';
  }

  return {
    status,
    percentConsumed,
    hoursRemaining,
    minutesRemaining,
    isOverdue,
    resolutionDeadline,
    responseDeadline,
  };
}

export function getProgressColor(percent: number): string {
  if (percent >= 100) return 'bg-red-500';
  if (percent >= 75) return 'bg-amber-500';
  if (percent >= 50) return 'bg-yellow-400';
  return 'bg-emerald-500';
}

export function formatTimeRemaining(hoursRemaining: number, isOverdue: boolean): string {
  const absHours = Math.abs(hoursRemaining);
  const prefix = isOverdue ? '-' : '';

  if (absHours < 1/60) return `${prefix}0m`;
  if (absHours < 1) {
    const mins = Math.floor(absHours * 60);
    return `${prefix}${mins}m`;
  }
  if (absHours < 24) {
    const h = Math.floor(absHours);
    const m = Math.floor((absHours - h) * 60);
    return m > 0 ? `${prefix}${h}h ${m}m` : `${prefix}${h}h`;
  }
  const d = Math.floor(absHours / 24);
  const h = Math.floor(absHours % 24);
  return h > 0 ? `${prefix}${d}d ${h}h` : `${prefix}${d}d`;
}

export function shouldTriggerAlert(
  percentConsumed: number,
  thresholds: number[],
  alreadyTriggered: number[]
): number | null {
  for (const threshold of [...thresholds].sort((a, b) => b - a)) {
    if (percentConsumed >= threshold && !alreadyTriggered.includes(threshold)) {
      return threshold;
    }
  }
  return null;
}

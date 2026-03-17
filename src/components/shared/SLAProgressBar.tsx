import { cn } from '@/lib/utils';
import { getProgressColor } from '@/lib/slaCalculations';

interface SLAProgressBarProps {
  percent: number;
  showLabel?: boolean;
  showThresholds?: boolean;
  thresholds?: number[];
  className?: string;
  height?: 'sm' | 'md' | 'lg';
}

export function SLAProgressBar({
  percent,
  showLabel = true,
  showThresholds = false,
  thresholds = [75, 90],
  className,
  height = 'sm',
}: SLAProgressBarProps) {
  const clampedPercent = Math.min(percent, 100);
  const colorClass = getProgressColor(percent);
  const heightClass = height === 'sm' ? 'h-2' : height === 'md' ? 'h-3' : 'h-4';

  return (
    <div className={cn('w-full', className)}>
      {showLabel && (
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>SLA Usage</span>
          <span className={cn(percent >= 100 ? 'text-red-600 font-semibold' : percent >= 75 ? 'text-amber-600 font-semibold' : '')}>
            {percent}%
          </span>
        </div>
      )}
      <div className={cn('relative w-full overflow-hidden rounded-full bg-muted', heightClass)}>
        <div
          className={cn('h-full rounded-full transition-all duration-700 ease-out', colorClass)}
          style={{ width: `${clampedPercent}%` }}
        />
        {/* Threshold markers */}
        {showThresholds && thresholds.map((t) => (
          <div
            key={t}
            className="absolute top-0 h-full w-0.5 bg-white/60"
            style={{ left: `${t}%` }}
          />
        ))}
      </div>
    </div>
  );
}
